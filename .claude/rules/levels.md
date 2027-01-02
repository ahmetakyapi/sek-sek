---
paths:
  - "game/levels.ts"
  - "game/cities/**"
  - "game/finales/**"
  - "game/extensions.ts"
  - "game/signatures.ts"
  - "game/assists.ts"
  - "scripts/art/*.py"
  - "game/sim.ts"
  - "game/medals.ts"
  - "scripts/solver.ts"
  - "scripts/verify-*.ts"
  - "scripts/audit-*.ts"
  - "scripts/new-city.ts"
  - "scripts/check-text.ts"
  - "scripts/city-check.ts"
  - "tests/sim.test.ts"
  - "tests/mechanics*.test.ts"
---

# Bölüm haritaları

Bağlayıcı çerçeve: `CLAUDE.md` → "Bölüm ölçütleri (kalıcı kural)". Burada yalnız işin el kitabı var.

## Harita lejantı (özet; tamamı `game/levels.ts` başında, davranışı `game/sim.ts` constructor'ında)

`#` zemin · `=` tek yönlü · `I` buz · `X` çatlak taş · `^ v` diken · `~` su · `> <` ok tuzağı · `S` yay ·
`M` yatay platform (`|` sınır) · `N` dikey (`:` sınır) · `O` sema halkası · `B` balon · `H J` horon / koçari · `Y` tokmak ·
`i` ıslak taş (katı, kaygan: hızlanma ve durma yavaş) · `p` itilen sandık (yürüyerek itilir, boşluğa düşer, üstüne çıkılır; suya düşerse yerine döner) ·
`[ ]` renkli blok, `_` plaka (Bursa'da gölge/ışık, Van'da gece/gündüz taşı olarak çizilir; kural aynı) · `K D` anahtar, kapı · `%` tünel ağzı (eski adıyla sahte duvar: karanlık bir aralık olarak çizilir, ardındaki cep mağara olur; en az 2 karo yüksek) · `*` dash halkası (toplanmaz, içinden geçilir; havada dash’i yeniler) · `A` gelgit suyu (Mersin: saatle dolar ve çekilir; aşağıda "Tasarım tuzakları") ·
`P` başlangıç · `F` bayrak · `C` hatıra · `$` pul · `!` nazar boncuğu · `E` çıkış (ana yolda meydan kapısına döner) ·
`W` derin su (yüzülür; `~` öldürür) · `Z` donan su · `?` tabela · `n` kişi · `k` dost hayvan · `e f h c u x j` düşmanlar · süs: `l t s z q w a o b` ·
`1 2 3` ışınlanma kapısı çiftleri · `4` uçuş tüyü · `5` hazine sandığı (anahtarla açılır) · `6` gizli köprü taşı (sandık açılınca katılaşır) ·
`7 8` yürüyen bant (sağa, sola) · `9` kanat halkası · `0` evren kapısı · `(` güneş taşı (Gün Evreni'nde katı) · `)` gölge taşı (Gölge Evreni'nde katı) ·
`-` kanal teknesi, `/` tramvay (binilen araç; hattın sonu `|` ya da duvar) · `,` açılır köprü · `ç` saat dişlisi (Prag) · `ş` vals pisti (Viyana) (Avrupa Defteri; aşağıda "Tasarım tuzakları").
`` ` `` yangın merdiveni (Amerika Defteri, New York: altına gelene iner, halat gibi tırmanılır; aşağıda "Tasarım tuzakları").
`ı ğ` bambu yayı (`ı` sağa, `ğ` sola fırlatır; Tokyo, Kyoto) · `ü` uçurtma ipi (asılana rüzgârla taşır; Pekin) (Asya Defteri; aşağıda "Tasarım tuzakları").
`Ç` fünikiler kabini + `İ` hat sonu (45° rayda binilen kabin; Valparaíso, Québec) · `ö` `Ö` sarkaç halat (saatle sallanan, tutunulan halat; `Ö` ters evre; Kopenhag, Cartagena) (18 Aralık 2026; aşağıda "Tasarım tuzakları").

`Ş` `Ğ` ışık lambası (sağa, sola) · `ñ` `Ñ` dönen ayna (`/`, `\`) · `Ü` ışık alıcısı · `Ä` ışık kapısı (perde) · `ë` tahterevalli tahtası · `ï` `Ï` tahterevalli dayanağı (`ï` sol yarı alçak, `Ï` sağ yarı alçak başlar) (19 Aralık 2026; ASCII harflerin hepsi dolu olduğundan Latin harfleriyle; aşağıda "Tasarım tuzakları").

`é` `É` nöbet taşı (`é` kalkanlı, başta katı; `É` baklavalı, başta çerçeve) · `ß` çan · `Š` çan kapısı · `ø` ipucu panosu (yan yana 1-4: genişlik sırayı seçer) (21 Aralık 2026; aşağıda "Tasarım tuzakları").

`â` terazi kefesi (aynı satırda ikişer ikişer eş) · `û` `Û` nefes bacasının sol / sağ yüzü (21 Aralık 2026; aşağıda "Tasarım tuzakları").

`à` ters yerçekimi kapısı · `ò` küçülme kapısı · `ó` fare deliği · `Ó` yaprak köprü · `í` `Í` kırmızı (+) / mavi (−) kutup kapısı · `ì` `Ì` kırmızı (+) / mavi (−) mıknatıs taşı · `á` yankı plakası · `Á` yankı kapısı ·
`ô` kum saati · `ê` `Ê` hafıza taşı (gerçek, sahte) (22 Aralık 2026; aşağıda "Tasarım tuzakları").

`ž` kayak rayı · `č` `Č` top (sallanan, dönen) · `ē` baloncuk · `ŝ` kanca halkası · `ī` izafiyet sınırı (ikişer) · `ą` `ę` `į` kırmızı, sarı, mavi boya · `ų` çeşme · `Ą` `Ę` `Į` `ŏ` `ĝ` `ů` kırmızı, sarı, mavi, turuncu, yeşil, mor taş ·
`ŵ` rüzgâr gülü · `Ŵ` yelkenli taş (`|` arası) · `ĭ` yansı ekseni · `ĩ` nilüfer · `Ĭ` yansı kapısı · `Ō` buz bloğu · `ō` geri kurma taşı · `ŋ` ateş · `Ŋ` dilek feneri (`:`'e dek) (24 Aralık 2026; aşağıda "On şehrin mekanikleri").

`ū` şemsiyelik · `ġ` altın · `Ġ` adak kâsesi · `ņ` ağır plaka · `Ņ` altın kapı · `ő` `Ő` balon (yukarıda sağa / yukarıda sola) · `ń` mochi taşı · `ť` kilit taşı · `ļ` dantel makarası · `Ź` `ź` taş yılanın başı ve yolu ·
`ĵ` `Ĵ` okçu yayı (sağa, sola) · `ř` vitray karosu · `Ř` ışığın ucu (ikişer) · `ď` dublör · `Ď` takas yıldızı · `ś` sahne işareti · `Ś` dekor kapısı (27 Aralık 2026; aşağıda "Harikaların mekanikleri").

Final karakterleri (`@ & Q G`) elle yazılmaz: `game/finales/index.ts` kurar.

## Katmanlar ve sıra

ana harita → `extend()` → `addSignature()` → `enrich()` (otomatik süs) → `applyAssists()` → `addFinale()`.
Yeni şehirlerin ana yolu `game/cities/<id>.ts`, meydan yolu `game/finales/<id>.ts`.

## Çalışma döngüsü

1. Haritayı yazdır, fikri yaz (dosya başına 2–4 satır yorum).
2. `node scripts/run.mjs scripts/verify-prelude.ts <id> --goster` (meydan yolu, saniyeler).
3. `npx tsx scripts/city-quick.ts <id>` temizlenince
   `JOBS=2 HIZLI=1 OUT="$(mktemp -d)" bash scripts/verify-all.sh <id>` (LEVELS, RESPAWN, BOSS, REACH, ITEMS, ENEMIES).
4. ITEMS ve ENEMIES koşmadıysa `node scripts/run.mjs scripts/audit-difficulty.ts <id>` (zayıf oyuncu; Kolay şehirde `--teknik` ile yürü+zıpla da geçmeli).
5. `node scripts/preview.cjs <id> arrival` ile göz at (ortak dev sunucusu 3101).

## Çözücünün kör noktaları

- "Aşağı" tuşuna basmaz: tek yönlü platformdan aşağı inişe dayanan yol doğrulanamaz.
- Düşman, ok ve boss yoktur: zamanlamayı sen kur, raporda "oynanarak denenmedi" de.
- Hareketli platform yakınındaki hedefler aramayı yavaşlatır; süre dakikayı geçiyorsa haritayı sadeleştir.
- Anahtar yol dışındaysa anahtarsız durumlar bütçeyi yer: anahtarı yolun üstüne koy.

## CLAUDE.md'den taşınanlar (26 Kasım 2026)

**Bölüm haritası değiştirmek.** Yeni şehir `game/cities/<id>.ts` içindedir; eski şehirler `scripts/art/newcities.py`, imza bölümleri `scripts/art/sig.py`.
Değiştir → `python3 scripts/art/newcities.py && python3 scripts/art/sig.py && python3 scripts/art/sync.py` →
`node scripts/run.mjs scripts/verify-levels.ts <id>`. Eski şehirlerin ana haritası doğrudan `game/levels.ts` içinde.

**Yeni şehir.** İskeleti tek komutla `npx tsx scripts/new-city.ts <id>` yazar (aşağıdaki her kayıt, TASLAK değerlerle; `--kuru` önce gösterir). Elle sıra: `types.ts` CityKey → `game/cities/<id>.ts` (ana yol) → `art.ts` (CITY, buildLayers) → `enemyDraw.ts` (KEEPSAKES: hatıra çizimi; yeni tür varsa ENEMIES / FRIENDS) → `render.ts` (karo, tezgâh `s`,
simge nesne `z`) → `music.ts` SCALES → `levels.ts` LEVELS + DECOR_CYCLE → `content.en.ts` →
`components/TurkeyMap.tsx` koordinat → `game/features.ts` → `game/finales/<id>.ts` (meydan yolu + nazar boncuğu) ve
`finales/index.ts` kaydı → `game/boss.ts` BOSSES (boss) + `game/bossDraw.ts` (çizimi) → `terrainDraw.ts` LOOK (zemin
malzemesi) → `public/cities/<id>.webp` ve `assets/cities/<id>.png` (`node scripts/art/banners.cjs <id>`) → `lib/storage.ts` ORDERS (eski sıra) → `tests/sim.test.ts`
plaka listesi. "Bölüm ölçütleri"ndeki maddelerin hepsi sağlanmadan ve `npx tsx scripts/city-check.ts <id>` OK vermeden şehir eklenmiş sayılmaz (CI de koşar). Ayrıntılı yol: `.claude/skills/yeni-sehir`. Şehir sırası değişince (yeni şehir) `lib/storage.ts` MAP_VERSION artır ve eski sırayı ORDERS'a yaz; haritanın kendisi değişince hiçbir sayı artırılmaz (aşağıda "Harita sürümü").

**Madalyalar.** Elle yazılmaz: `game/medals.ts` (çözücü süresi × 1,2 + insan paylı boss botu × 1,0, 1 Aralık 2026'dan beri; altın daha zor; gümüş × 1,3, bronz × 1,75;
eskisinden uzun olmaz). Dünya defterlerinde pay zorluğa göre daha bol (`WORLD_PAY`: Çok Zor × 1,35 ve boss × 1,15; 29 Aralık 2026, kullanıcı: "Valencia zordu, altın baya zor"); Türkiye'nin süreleri değişmedi. Haritası ya da boss'u değişen şehirde `node scripts/run.mjs scripts/solver-time.ts <şehir>` ve `bossbot` ile ölç,
SOLVER_TIME / BOSS_TIME'a yaz (hile önleme testi de SOLVER_TIME'ı okur).

**İkinci defter.** Rize, Artvin, Kars, Bitlis, Ağrı ve dönüş yolu Giresun, Tokat, Denizli, Zonguldak, Mersin, Karabük, Aydın, Balıkesir, Elazığ, Afyon, Bingöl (`FIRST_BOOK` = Rize'nin sırası; defter Bingöl'ün yüzen adalarında biter). Bayburt ilk kez bitince final
sahnesi (`Ending`) açılır, sonundaki "İkinci Defteri Aç" Rize'yi yükler. Final ve Tam Tur ilk defterin 30
şehriyle kalır (ikinci defterin aynası doğrulanmadı). Biten en ileri şehrin ardındaki her zaman açıktır (`normalizeSave`):
yol uzayınca son şehri bitirmiş oyuncu yeni şehre geçer. Yeni defter eklenirse aynı kalıp.

**Meydan yolu değiştirmek.** `game/finales/<id>.ts` → `node scripts/run.mjs scripts/verify-prelude.ts <id> --goster` (OK demeli) →
`node scripts/run.mjs scripts/verify-levels.ts <id>`. Yasak karakterler: `C K $ D P E @ & Q G`; tam bir `!` olmalı.

## Tasarım tuzakları (öğrenilmiş)

- Platformun yerden yüksekliği **en çok 32 piksel** (2 karo) olsun; 48 piksel zıplama sınırıdır, oyuncu çoğu zaman tutturamaz.
- Oyuncu her duvara tırmanabilir: bir alanı kapatan duvar haritanın en üst satırına kadar çıkmalı.
  Tepeye dayanan duvar göğe kadar katıdır; haritanın `SKY_ROWS` (4) karo üstü tavandır (`sim.ts` `tile`): duvar dibinde
  sekerek ekranın dışına tırmanılmaz. Kamera bu gök payını gösterir, zemin çizimi tepeye dayanan sütunu ekranın üstüne
  dek sürdürür (`terrainDraw.ts` `drawAbove`): duvar "üstünden aşılır" gibi kesik görünmez.
  Düğmeli blok (`[` `]`), ritim bloğu, kapı da tepeye dayanınca **o an katıysa** göğe kadar katıdır (`tile`: `isSolid(tx, 0)`)
  ve çizimde göğe dek sürer (`render.ts` `SKY_PILLAR`): Manisa'da altın sütunun tepesinden tırmanıp haritanın üstüne çıkılıyor,
  bulmaca atlanıyordu (11 Aralık 2026, kullanıcı).
- Alçak tavanlı koridorda zıplama kısalır; dikenli çukur 2 karoyu geçmesin.
- **Rüzgâr gerçek kuvvettir** (`LevelDef.wind`, `sim.ts` `PHYS.windAir` / `windGround`): havadaki hedef hızı kaydırır, yerde
  yalnız yürürken; dururken itmez. Bayburt'un karşı rüzgârında atlayış ~0,75 karo kısalır. Esinti ~5,7 sn'de güçlenip
  zayıflar: rüzgâra karşı atlayış en zayıf esintide de zayıf oyuncuya yetmeli. Rüzgârlı şehre dokununca
  `audit-difficulty` koş. (14 Kasım'a dek rüzgâr hıza eklenip hedefe kırpılıyor, neredeyse hiç hissedilmiyordu.)
- İkinci defterin lejantı: `L` halat (havadayken değince tutunulur; ↑↓ tırmanılır, zıplayınca bırakılır, zıplayıp yeniden
  yakalayarak da tırmanılır), `R` teleferik halatı (altından zıplayınca asılınır, ←→ elle ilerlenir, zıplayınca ya da ↓ ile
  düz aşağı bırakılır), `W` derin su (yüzülür: zıplama kulaç; boğulma yok). **Suda zıplanmaz** (16 Aralık 2026, kullanıcı): yüzeyde kulaç sudan yalnız 2 karo
  yakınında yüzeyi aşan katı bir kenar (kıyı, iskele, kaya) varken çıkarır (`sim.ts` `shoreBeside`, `PHYS.swimLeap`); açık suda yüzeyde
  basmak yalnız su üstünde tutar (`PHYS.swimFloat`). Sudan yüksek taşa çıkış kıyının dibinde olsun. Öldüren `~` ile
  karışmasın diye `W` açık turkuaz çizilir. Çözücü asılı ve yüzen durumları da dal sayar (`tests/mechanics*.test.ts`).
  Teleferiğin bittiği yer güvenli zeminin üstünde olsun: bırakınca düz aşağı inilir.
- `A` gelgit suyu (Mersin; `sim.ts` TIDE, TIDE_CYCLE): saate bağlı 8 sn'lik döngü (2,6 sn yüksek, 1,4 sn iner, 2,6 sn alçak,
  1,4 sn yükselir). Birbirine değen `A` kareleri bir havuzdur, suyu düz durur: yüksekte en üst karesine
  dek dolar (derin su `W` gibi yüzülür, nefes kuralı geçerli), alçakta tamamen çekilir (boş hava; kalıcı su gerekirse altına `W`).
  `tile()` karonun o anki hâlini verir (SWIM ya da EMPTY), ham hâli `isTide()`. Havuzun üstü kıyıyla aynı hizada olsun
  (yoksa su havada asılı durur). İki yönlü kullan: yüksek suda kıyının dibinden (2 karo içinde katı kenar) sıçrayarak yüksek taşa (yalnız suyla erişilen taş
  duvardan en az 8 karo uzak olsun: her duvar tırmanılır), alçak suda dipten ve mağara ağzından yürü (yüksekte dalınır).
  Dipte duran oyuncu boğulmaz: su altı süresi (~3,8 sn) nefesten kısa. Uyarı: değişimden 0,9 sn önce varılacak çizgide köpük
  yanıp söner (`mechDraw.ts` `drawTidePools`, saat ara değerlenir) ve havuza 14 karo yakın oyuncuya ses (`tideUp` / `tideDown`). Düzenleyicide
  de karo (`A`). Mersin bütün Sinir Bozucu fiziklerinde kanıtlı (RAGE_PROVEN); Kovalamaca'da köpek gelgit havuzunun başında bekler. Çözücü yakındaki gelgitin evresini durum sayar; geniş havuz aramayı
  yavaşlatır, havuzu dar tut.
- `{` `}` ritim blokları (`sim.ts` RHYTHM): saate bağlı iki takım, 1,6 sn'de bir yer değiştirir, kaybolmadan 0,45 sn önce yanıp söner;
  belirecek blok oyuncunun içindeyse oyuncu çıkana dek boş kalır (`rhythmHold`). Çözücü yakındaki ritim evresini durum sayar.
  Tam zamanında yay: yaya inerken zıplama basılıysa (tampon) sekiş ×1,22 (`PERFECT_SPRING`); yalnız isteğe bağlı kestirme.
- Ritim bloğu belirirken oyuncu onun içindeyse çözücü (ve onun yolunu tekrar oynayan `verify-enemies`) olanı yanlış hesaplar:
  çözücünün anlık görüntüsü `rhythmHold` / `rhythmLast` taşımaz (30 Kasım 2026, Kahramanmaraş'ın meydan yolu). Ritim taşını oyuncunun
  durup beklediği basamakta kullanma (merdiven gibi); atlanıp geçilen taşta kullan. Snapshot bu alanları taşıyınca kural kalkar.
- `;` şelale (Kastamonu; `sim.ts` WATERFALL, FALLS): termalin tersi, saate bağlı değil. Fizikte boşluk; gövdesinin ortası içinde
  olan oyuncunun yerçekimi ×1,8, yukarı giderken ×2 (zıplama ~yarıya iner: ~50 → ~25 px), düşüş sınırı ×1,6 (480 px/sn). Islak kaya:
  içindeyken duvarda kayılmaz, duvardan sekilmez. Yatay hareket ve dash serbest (yatay dash şelalede itilmez). Girişte `splash`
  olayı (su şırıltısı + iki çan damlası, damla parçacıkları). Ölçü (`tests/mechanics*.test.ts` "şelale"): zorunlu yolda şelale en çok
  3 karo geniş; altı öldüren boşluksa koşarak atlanan en çok 2 karo (zayıf oyuncu da geçer), 3 karo zıpla + yatay dash ister
  (Orta/Zor; dash'e pencere geniş). Dibine genellikle havuz (`W`): içine düşen yüzer, havuzun içinde şelale itmez ama yüzeyde
  sıçrayan şelaleye girip geri düşer; havuz şelalenin en az bir yanında 2+ karo taşsın, kıyıya şelalenin dışından çıkılsın.
  Hatıra, pul, nazarı şelalenin içine koyma (girince geri itilir). Çözücü dinlenme durumundan dallanır (şelale dinlenme değil,
  anahtar değişmez); köpek şelalenin çevresinde oturur. Çizimi `mechDraw.ts` `drawWaterfall` (ara değerli saatle aşağı akan şeritler,
  sol kenar parıltısı, tepede dudak, dipte köpük ve sis).
- `V` yükselen hava (Balıkesir; `sim.ts` LIFT, THERMAL): fizikte boşluk; gövdesinin ortası içinde olan oyuncu yerçekimi yerine
  yukarı itilir (en çok 170 px/sn), sütunun tepesinde asılı kalır, oradan yana atlar; aşağı basan iner (çözücü aşağı basmaz:
  yana çıkar). Termalin en üst `V` satırı, inilecek taşın üstündeki yürüme satırından en az bir satır yukarıda olsun
  (`tests/mechanics*.test.ts` "yükselen hava"). Termalde dash yenilenmez. Çözücü termalin içinde de dallanır (`p.lift`);
  köpek termalin çevresinde oturur. Çizimi `mechDraw.ts` `drawUpdraft` (yukarı akan çizgiler, tüy ve yaprak, dalgalı tepe).
- `Z` donan su (Elazığ; `sim.ts` FROST, FROST_CYCLE): saate bağlı, saat 0'da buz; 2,4 sn buz (ICE: katı, kaygan), 2,4 sn derin su
  (yüzülür, nefes kuralı). Bütün `Z` aynı anda döner; değişmeden 0,7 sn önce buz çatlar, su kırağılanır (`drawFrostWater`), yakındaki
  oyuncuya ses (`freeze` / `thaw`). Donma anında oyuncunun içindeki karo çıkana dek su kalır (`frostHold`);
  yüzeyde yüzen ise buzun üstüne kaldırılır (`liftOnIce`). Buz altında en çok
  2,4 sn beklenir (nefesten kısa). `tile()` karonun o anki hâlini verir, ham hâli `isFrost()`; zemin önbelleğine girmez
  (`terrainDraw.ts` `tileOf`). Hatıra, pul, nazarı `Z`nin içine koyma (W ya da hava). Çözücü yakındaki evreyi durum sayar.
  Çözücünün anlık görüntüsü `frostHold` ve `frostLast`'ı taşır (22 Aralık 2026, Stokholm: taşımazken önceki dalın buzu görünüyor,
  verify-enemies açık haritaya "çözücü yol bulamadı" diyordu). `rhythmHold` hâlâ taşınmaz (yukarıda).
- Derin suda nefes (`sim.ts` AIR, 6 sn): başı `W` içindeyken azalır, sudan çıkınca dolar, biterse boğulur (`drown` olayı).
  Son üç saniyede her saniye `breath` olayı (ses, titreşim, kabarcık, ilkinde "yüzeye çık" sözü); başın üstünde kabarcık
  simgeli çubuk (son 2,5 sn kırmızı, içinde kalan saniye, ekran kenarı mavi nabız: `render.ts` `drawBreath`); boğulunca
  düşüş sözü yerine nedeni yazar. Yüzme pozu kurbağalama döngüsü (`heroDraw.ts` `swimStroke`, föyde "kulaç"). Havasız su tüneli zayıf oyuncu için ~2,5 sn'yi geçmesin; suya dokunan haritada
  verify-levels / respawn / items koş. Suda aşağı basan dalar (`PHYS.swimDive` 150 px/sn, batma 70; çözücü aşağı basmaz, yalnız
  kolaylık) ve yan yüze çarpan geçidin ağzına `swimAssist` (8 px) kadar kayar: 2 karoluk su altı geçidine girerken baş ya da
  ayak taşa takılmaz (9 Aralık 2026, kullanıcı: su altı geçitlerine geçmek zordu).
  Suda aşağı basanın ayağının altında bir karo içinde dar bir ağız (su altı ışınlanma kapısı, tek karoluk geçit) varsa gövde
  o sütunun ortasına kayar (`diveFunnel`, 140 px/sn) ve dalarken kenar yardımı kapalıdır: 12 px gövdeyi 16 px ağza elle
  hizalamak gerekmez (11 Aralık 2026, kullanıcı: Tunceli'nin meydan yolunda suyun dibindeki kapıya aşağı okla inilemiyordu).
- `"` havuz teyzesi (Afyon'un termal oteli; `sim.ts` AUNT, `auntFacing`, `auntSees`): karesi derin sudur. Saate bağlı 2,8 sn'de bir
  döner, dönmeden 0,7 sn önce "Hı?" balonu (render `auntBubble`). Baktığı yönde 9 karo içinde, ±3 karo yükseklikte, arada katı
  karo yoksa ve oyuncunun başı su üstündeyse görür: "Aaaa!" (`shriek` olayı) diye bağırıp oyuncunun durduğu yere kavisli havlu fırlatır
  (`AUNT.towel`, 185 px/sn, öngörüsüz: koşan, zıplayan ya da dalan kaçar; havlu suya değince söner), 0,9 sn soluklanır
  (24 Kasım 2026: kullanıcı isteğiyle zorlaştı; görüş 6 → 9 karo). Havlu değen bayraktan
  doğar; teyzeye değen de yakalanır, ezilmez.
  Güvenli cevaplar: sırtı dönükken geç, araya katı bir şey al, dal, havluyu görünce kaç. Her teyzenin yanından geçmek için ~1,5 sn'lik pencere ya da dalış yolu bırak.
- `+` yüzen ada (Bingöl; `sim.ts` SINK, Platform axis `f`): bir satırdaki bitişik `+` tek adadır, gölün yüzünde yüzer (altındaki satır
  `W` ise adanın karoları da sudur: göl adayla aynı satırdadır). Üstünde durana 11 px/sn batar, 11 px batınca (~1 sn) gömülür:
  1,5 sn üstüne basılmaz (oyuncu suya düşer), sonra çıkar; kısa basıp geçen batırmaz. Altına mutlaka `W` (öldüren `~` değil),
  zincirde arada nefes taşı. Çözücü batma hâlini durum sayar; çizimi `render.ts` `drawIsland` (su örtüsü adanın karesine çizilmez).
- Yürüyen düşman (`e`, `x`) etkin doğuş yerine 2,5 karodan çok yaklaşmaz (`SPAWN_CLEAR`, `sim.ts`) ve doğuşta bayraktan uzağa yürür: doğan yolcu yerinde durunca ölmez
  (`tests/mechanics.test.ts` "geri doğuş"). Düşmanı yine de bayraktan en az 6 karo uzağa koy. Parça sonundaki devriye, arada basamak ya da boşluk
  yoksa bir sonraki parçanın bayrağına ve kişisine yürür (Panama, elle oynandı): oraya düşman konmaz.
- Suda yüzen düşmanlar (karesi derin su sayılır): `y` Esoli (köpekbalığı: devriye → yüzeni görünce titreyip uyarır → hamle →
  soluklanır; ezilmez, kaçılır), `U` pirana (±2,5 karo gidip gelir; basılır, dash'le vurulur).
- Van'ın öldüren sularında gölün canavarı yüzer (`render.ts` drawLakeMonster): süs, zararsız; su katmanı alt yarısını örter.
- `T` nitro tüpü (`sim.ts` NITRO): alınınca 3 sn hızlı koşu (×1,55; atlayış hızla uzar), 4 sn'de yeniden dolar. Yalnız isteğe bağlı
  kestirme olarak kullan: zorunlu yolu nitroya bağlama (zayıf oyuncu kaçırabilir). Çözücü nitroyu durum sayar.
- `1` `2` `3` ışınlanma kapısı (`sim.ts` PORTAL_PAIRS, `tryPortal`): aynı rakamdan haritada **tam iki** kapı bir çifttir
  (düzenleyici başka sayıyı reddeder; oyunda çiftsiz kapı ışınlamaz). Fizikte boşluk. Gövde ortası kapının karesine girince
  çiftinin karesinin ortasına konur; hız ve yön korunur (koşarak giren koşarak, düşerek giren düşerek çıkar). Varılan kapıdan
  gövde ortası çıkmadan yeniden ışınlanmaz (`Player.warpLock`): döngü yok, kapıda durmak güvenli. Renk 1 turkuaz, 2 mercan,
  3 altın; içinde rakam kadar nokta (renk körü). Işınlanınca `portal` olayı (ses, iki kapıda ışık), kamera uzaksa yeni yere
  kesilir; co-op'ta eş de geçer; Kovalamaca'da köpek de geçer, varılan kapıda kısa bekler. Ölçü: kapı yerde (karonun altı
  zemin) ya da düşüş yolunda dursun; varılan kapının önü en az 2 karo açık olsun (hız korunduğu için koşan oyuncu dışarı
  akar). Düşerek girilen kapının çifti güvenli bir yere düşürsün (düşüş hızı korunur). Kapı tek yönlü değildir: geri
  dönüşü de düşün (her iki kapıdan da çıkış yolu olsun ya da arkası kapan olmasın). Çözücü kapıdan çıktığı anda (havada da)
  dal açar ve `warpLock`u durum sayar.
- `4` uçuş tüyü (`sim.ts` FLIGHT): nitro gibi alınır, 5 sn'de yeniden dolar; alınınca hemen havalanır (yükselişi zayıfsa dikey hız
  `-FLIGHT.rise` olur, kollar bir kanat vuruşuyla açılır; 9 Aralık 2026, kullanıcı: alınca direkt uçmaya başlasın). İlk `FLIGHT.kick` (0,5 sn) zıplama basılı olmasa da itilir: uçuş alınır alınmaz başlar (11 Aralık 2026, kullanıcı). 2,5 sn uçuş: zıplama basılıyken yerçekimi yerine
  yukarı itilir (en çok 120 px/sn; yerden zıplayan önce kendi zıplamasını yaşar), bırakınca süzülür (düşüş en çok 70 px/sn).
  Dash ve duvar sekmesi uçuşta da çalışır; suda ve termalde uçuş itmez. Bitmeden 0,6 sn önce oyuncunun çevresindeki halka
  altın renge döner ve nabız gibi soluklaşıp parlar, bir kez `flyWarn` sesi. Tam uçuşta ~300 px (~18 karo) yükselinir; bırakarak süzülürken
  koşu hızıyla 2,5 sn'de ~250 px (~15 karo) yatay yol alınır. Zorunlu yol olabilir (nitronun tersine): ama uçuşun bittiği
  yer zayıf oyuncu için de güvenli olsun: zorunlu uçuşta en çok **10 karo** genişlikte boşluk, en çok **10 karo** yükseklik
  (süre payı ~%40). Tüyü uçuşun hemen önüne koy (yolda dolduğu için geri dönmek gerekirse 5 sn beklenir). Hatıra, pul, nazar
  yalnız uçuşla erişiliyorsa tabela ya da insan bunu söylesin. Çözücü uçuşta 0,3 sn'de bir dal açar (zıplama basılı = yükselir,
  bırakılı = süzülür), kalan süreyi çeyrek saniyelik dilimlerle durum sayar; köpek oyuncu uçarken oturur.
- `5` hazine sandığı + `6` gizli köprü taşı (`sim.ts` chestBox, BRIDGE): sandık yerde durur (katı değil). Anahtar (`K`) taşıyan
  oyuncu dokununca açılır: kapak açılır, ışık, `chest` olayı, **anahtar harcanır**; haritadaki bütün `6` belirir ve katı olur
  (açılana dek fizikte boşluk, soluk kesik hatlı hayalet). Belirecek taş oyuncunun içindeyse oyuncu çıkana dek boş kalır
  (`bridgeHold`). Sandık bayraktan doğuşta da açık kalır (anahtar gibi). Haritada en çok bir sandık. Kapı (`D`) ile birlikte:
  sandıksız haritada anahtar kapıları eskisi gibi açık tutar; sandıklı haritada anahtar kapıya ya da sandığa, **hangisine önce
  dokunulursa** orada harcanır (`doorOpen`), öbürü kapalı kalır: aynı haritada ikisini zorunlu yola koyma. Ölçü: anahtarı
  sandığa giden yolun üstüne koy, köprü yalnız sandıktan sonra gerekli olsun (sandıktan önce `6` üstünden geçilmesi gerekirse
  kapan). Köprünün altı boşluksa en az 10 karo geniş olsun ya da tavana dek duvarla kapalı (8 karo zıpla + dash ile aşılıyor).
  Çözücü `chestOpen` / `doorOpen` durumunu sayar (yalnız sandıklı haritada anahtara girer).
- `7` `8` yürüyen bant (`sim.ts` BELT, 2 Aralık 2026): fizikte tam katı taş (`World.belts` yönü ayrı tutar). Üstünde duran (gövde ortasının
  altındaki karo) 60 px/sn bandın yönüne taşınır: koşu 100 olduğundan banda karşı 40 px/sn, bantla 160 px/sn. Banttan zıplayan bandın
  hızının 0,8 katını yatay hız alır (bantla atlayış uzar, karşı kısalır). Havada ve dash'te etkisiz; saate bağlı değil.
  Ölçü: bant ucunda dikenli çukur varsa banda inişten sonra en az **4 karo** pay; banda karşı zıplayışta boşluk en çok **2 karo**;
  zorunlu yolda bantla da 3 karo üstü boşluk yok. Banda karşı uzun yürüyüş sıkıcıdır: kısa tut. Çizim `enemyDraw.ts` `drawBelt`.
- Kanat halkası zinciri **aynı boyda** dizilir (yeni haritalar için; eskiler elle oynanınca bakılır), ilk halka kıyıdan en çok 3 karo; ardışık en çok 3 halka, halka bayraklı kolay bir yerde önce öğretilir (Vancouver, elle oynandı: yükselen dört halkada 6 ölüm).
- `9` kanat halkası (`sim.ts` WING): içinden geçilir, bir kez **havada zıplama** hakkı verir (`Player.wing`); yere, halata, suya değince
  söner, hak birikmez (eldeyken başka halka alınmaz). Zıplama basılınca önce yer/coyote, sonra duvar sekmesi, yoksa havadaki zıplama
  (yerdekiyle aynı hız, ~3 karo). Halka 2,5 sn'de dolar. Tahterevalliden sonraki halka, sağa basılı fırlatışın gerçek yolunda durur (çözücü dash'le bulur, insan bulamaz; Siem Reap). Çözücü halkadan havada geçince makroyu keser ve dal açar (`canBranch`).
  Ölçü: aynı yükseklikte halkadan halkaya en çok **4 karo** yatay (ikinci halka alçaksa 5; temel hareketle 5 her zaman geçilmiyor), **3 karo** yukarı; zincir en çok 4 halka, başı ve sonu güvenli zeminde.
- `0` evren kapısı, `(` güneş taşı, `)` gölge taşı (`sim.ts` REALM_SUN / REALM_SHADE, `tryRealm`): iki evren, Gün (realm 0, harita
  bunda başlar) ve Gölge (realm 1). Güneş taşı yalnız Gün'de, gölge taşı yalnız Gölge'de katıdır; öbür evrende hayalettir. Gövde ortası
  kapının karesine girince bütün haritanın evreni döner, çıkana dek yeniden dönmez (`Player.realmLock`); geçişte gövdeye taş gelecekse
  dönmez (kapının bir karo çevresine evren taşı koyma). Bayrak alınan andaki evren saklanır (`cpRealm`), ölünce o evrende doğulur:
  bayrağı o evrende güvenli yere koy. Gölge Evreni'nde ekran mora çalar (`render.ts` `drawFront`, ön tamponda tek dolgu). Çözücü evreni
  ve kapı kilidini anahtarda sayar, kapıdan geçince dal açar. Kimse sıkışmaz: her evrende oyuncunun bir çıkışı olsun.
  **Kapı tek karodur** (21 Aralık 2026, kullanıcı: "üst üste gece gündüz çeviren küre tekli olsun"): yürünen satıra tek `0` yaz (gövde ortası o kareye girer); üst üste iki kapı yazma (`tests/mechanics*.test.ts` "evren kapısı tek karodur", şehirler ve parkurlar).
  Tepeye dayanan evren taşı duvarı (o evrende katıyken) göğe uzanır, üstünden tırmanılmaz. Dash'li zıplayış düz zeminde 8 karo
  aşar: yanlış evrende atlanmasın istenen evren taşı tarlasında iki katı nokta arası en az 9 karo olsun.
- `-` kanal teknesi ve `/` tramvay (Avrupa Defteri: Amsterdam, Paris'in Seine kıyısı / Prag, Viyana; `sim.ts` VEHICLE,
  Platform axis `v`, 11 Aralık 2026): iki görünüm, aynı fizik (tek istisna `VEHICLE_SPEED`: Shanghai'nin maglev'i 120 px/sn). Bir satırdaki bitişik karolar tek araçtır: **tam 3 karo** yaz.
  Yalnız yukarıdan inilen tahtadır: yandan itmez, ezmez, altından ve içinden geçilir. **Hat** aracın satırında iki yana `|`
  (ray sonu) ya da katı karoya (`#`, `=`, `X`, köprü, başka araç…) dek uzanır; araç hattın bir ucunda durur ve **öbür ucuna**
  (uzun yana; eşitse sağa) gider: aracı hattın başına, kıyıya/durağa dayalı koy. Döngü: durakta bekler →
  üstüne inilince (`boat`/`tram` olayı: düdük ya da çan) 0,4 sn sonra 64 px/sn (4 karo/sn) kalkar → hattın sonunda durur,
  en az 1 sn bekler; üstünde kalan oldukça orada kalır → üstünde kimse kalmayınca (indi, düştü) 2,5 sn sonra 96 px/sn ile
  durağına döner (yolun ortasında inilirse de); dönen araca binen durakta yeniden kalkar. Ölünce bütün araçlar durağa döner.
  Tekne: suyun **en üst satırına** yaz, altı `W` (karoları ve hattın ucundaki `|` su olur); güverte su yüzünün 3 px üstünde.
  Tramvay: sokağın (zeminin) bir üst satırına yaz; güverte sokaktan 10 px yukarıda (üstüne zıplanarak binilir, yürüyerek
  değil); çizim hattın boyunca havai tel, iki uçta direk ve rayı da çizer. Ölçü (`tests/mechanics*.test.ts` "binilen araç"):
  hat en çok **30 karo** (en uzun yolculuk ~7,5 sn, dönüş ~5 sn); güvertenin üstünde hattın boyunca **2 karo** boş (tabela,
  kişi, köprü, tavan yok: üstündeki taşa çarparsa araçtan kayar; bilinçli istisna Meksiko'nun ikinci kanalı: 1 karo yüksek, 2 karo geniş alçak köprülerin
  üstünden yolcu atlar, tekne altından geçer; düşen yüzer). Teknenin iki ucundaki kıyı (`#`) teknenin satırındadır:
  kıyının üst yüzü güvertenin 1 px üstü, yürüyerek inilir; tramvaydan sokağa 10 px inilir. Zorunlu yol olabilir (çözücü
  biner ve bekler); öldüren suyun (`~`) üstünde kullanılırsa düşen bayraktan doğar ve araç durağındadır: bayrağı durağa yakın
  koy. Tek araca zorunlu yolda iki kez binmek gerekmesin (dönüşü 2,5 + hat/6 sn bekletir). Çözücü aracın yerini, durumunu ve
  boş kalma süresini durum sayar (`solver.ts` `vehicleKey`); köpek hattın çevresinde oturur. Çizim `enemyDraw.ts` `drawVehicle`
  (`render.ts` `drawVehiclesHD`): tekne su yüzünde saatle sallanır (fizik sabit).
- `,` açılır köprü (Amsterdam'ın kanal köprüleri, Prag; `sim.ts` DRAWBRIDGE, DRAW_CYCLE, 11 Aralık 2026): bir satırdaki
  bitişik `,` tek köprüdür; kıyıyla **aynı satıra** (yürüme yüzeyine) yaz. Saate bağlı 6 sn döngü, saat 0'da iner: 3,6 sn
  inik (katı taş gibi yürünür), 2,4 sn kalkık (boşluk; iki ucundaki menteşeden kanatlar dikilir). Kalkmadan **0,7 sn önce**
  köprü başlarında sarı lamba yanıp söner ve yakındaki (14 karo) oyuncuya zil (`bridgeBell`). Bütün köprüler aynı anda döner.
  **Üstünde biri varken kalkmaz:** oyuncu köprünün üstündeyse ya da 3 karo üstünde zıplıyorsa köprü o inene dek bekler
  (lamba yanıp sönmeyi sürdürür), sonra kalkar; inerken içinde biri varsa o çıkana dek açık kalır (kimse sıkışmaz).
  **Altı su ya da sığ çukur (bölüm kuralı, test bekler):** köprünün her karosunun altında ilk dolu karo `W` (ya da gelgit),
  veya köprünün **en çok bir boş satır** altında zemin (sığ çukur: düşen yürüyüp 2 karo zıplayarak çıkar). Öldüren `~`,
  diken, dipsiz boşluk yok. Su ise kıyıya çıkış en çok 2 karo yüksek olsun (kıyının dibinden sıçrayarak; açık suda zıplanmaz). Ölçü: dash'li zıplayış
  8 karo aşar: bekletmesi istenen köprü **en az 9 karo**; daha kısası atlanabilir kestirmedir (Kolay şehirde 4-6 karo, düşen
  yüzer). Hatıra, pul, nazarı köprünün üstüne ya da kanat yayına koyma. Bayrağı köprünün üstüne koyma. Çözücü yakındaki
  köprünün evresini (0,6 sn dilimler) ve kalkık/inik hâlini durum sayar, kıyıda bekleyerek geçer (`solver.ts` `drawKey`);
  hâl anlık görüntüde (`Snapshot.draws`), `verify-respawn` her anda doğru izler. Köpek köprünün çevresinde oturur. Çizim
  `enemyDraw.ts` `drawDrawbridge` (`render.ts` `drawDrawbridgesHD`); zemin önbelleğine girmez (`terrainDraw.ts` `tileOf`).
- `ç` saat dişlisi (Prag'ın Orloj'u; `sim.ts` GEAR, `gearPhase`, Platform axis `g`, 12 Aralık 2026): bir satırdaki bitişik `ç`
  tek dişlidir, **2 karo** yaz (tepsi genişliği = karo sayısı). Karo fizikte boşluk; göbek karoların ortasında, satırın **alt
  kenarında**. Dört tepsi 4 karo (64 px) yarıçapla saat yönünde döner ve hep yatay kalır. Saate bağlı 2,8 sn döngü (saat 0'da
  durur): kollar 12-3-6-9'da 1,4 sn bekler, sonra 1,4 sn'de yumuşak çeyrek tur. Dönmeden **0,45 sn önce** göbekteki çekiç zile
  iki kez vurur, göbek taşı ve tepsi uçları yanıp söner; yakındaki oyuncuya tik-tak (`gearTick`). Bütün dişliler aynı anda döner;
  aynalı haritada saatin tersine. Dururken tepsiler karo kafesine oturur: göbek `çç` satır h, sütun g, g+1 ise 9 ve 3'teki
  tepsilerin üstü (h+1). satırın tepesi (yürüme yüzeyi h. satır), 9'daki tepsi g-4..g-3, 3'teki g+4..g+5; tepedeki tepsi
  h-3. satırın tepesi, dipteki h+5. satırın tepesi (g..g+1). Tepsi binince taşır; binilen tepsi taşa yaklaşırsa üstündeki
  düşer (taşa sokulmaz, o an tepsiye basılmaz). **Süpürme kutusu boş (bölüm kuralı):** g-4..g+5 sütunları, h-4..h+5
  satırları arasında taş, köprü, tabela, kişi yok (tepedeki yolcunun başı h-4. satıra girer; dipteki tepsinin gövdesi h+5.
  satırda). Kıyılar 9 ve 3'teki tepsinin hizasında, kenara dayalı (g-5 ve g+6. sütun): dururken yürüyerek binilir ve inilir.
  9 ile 3'ün dış uçları arası **10 karo**: dash'li zıplayış (8) aşamaz, dişli zorunlu yol olabilir. Tepeden inilecek galeri
  tepedeki tepsinin **2 karo** üstünde (h-5. satır; altı yolcunun başından 2 px yukarıda) ve g+2. sütundan başlar
  (tepsinin üstü açık kalır). Dipteki tepsinin altında bir boş satır: çukurun tabanı ya da diken en erken h+7. satırda
  (dipteki tepsinin yolcusu dikene değmez; güvenli çukurda tabandaki oyuncu tepsiye 2 karo zıplar). Kimse sıkışmaz: tepside kalan dört durakta kıyıya döner; güvenli çukurdan
  dipteki tepsiye 2 karo zıplanarak çıkılır. Çözücü yakındaki dişlinin evresini (0,2 sn dilimler) durum sayar (`solver.ts`
  `clockKey`, dişli yokken boş). Köpek dişlinin çevresinde oturur. Çizim `enemyDraw.ts` `drawGear` (`render.ts`
  `drawGearsHD`): arkada sabit astronomik kadran, dönen pirinç dişli, kollar, güneş ve ay ibresi, göbekte zil ve çekiç.
- `ş` vals pisti (Viyana'nın balo salonu; `sim.ts` WALTZ, `waltzPhase`, 12 Aralık 2026): fizikte tam katı taş, üstünde duranı
  bant gibi taşır (`BELT.speed` 60 px/sn; zıplayan `BELT.carry` katını yanına alır) ama yönü saatten: ölçü 3 × 0,6 sn vuruş
  (BİR-iki-üç), çift ölçüde sağa, tek ölçüde sola (saat 0'da sağa). Bütün pistler aynı anda döner. Ölçünün
  **üçüncü vuruşu** uyarı: kakma lambalar yanıp söner, dolu ok solar, gelecek yönün içi boş oku belirir; yakındaki oyuncuya
  iki çan (`waltzTurn`). Duran oyuncu bir ölçüde ~6,75 karo kayar: dikenli aralığın yanındaki ada en az **6 karo** (öğretici
  pist güvenli zeminde, uçları duvar ya da düz zemin), aralık en çok **3 karo** (pistin ittiği yöne zıplayan rahat aşar, karşı
  yöne zıplayan kısa düşer: Zor şehir). Pistin üstü kapalıysa çizilmez. Çözücü yakındaki pistin vuruşunu durum sayar
  (`clockKey`). Çizim `enemyDraw.ts` `drawWaltz` (`render.ts` `drawWaltzHD`): balıksırtı meşe parke, kayan cila parıltısı,
  pirinç süpürgelik ve ceviz pano.
- `` ` `` yangın merdiveni (Amerika Defteri, New York; `sim.ts` LADDER, FIRE_ESCAPE, 12 Aralık 2026): bir sütundaki üst üste
  karolar tek merdivendir (`World.ladders`: sütun, üst ve alt satır, `ext` inik boy). Toplanıkken yalnız üstteki `fold` (2) karo
  iniktir; altına gelen oyuncu (gövde ortası sütunun bir karo yanına dek, gövdesi merdivenin üst ucu ile alt ucunun 4 karo altı
  arasında) `warn` (0,25 sn) tıngırtıdan (`ladderRattle`) sonra merdiveni indirir: 240 px/sn ile alt ucuna dek (`ladderDrop`).
  İnik karo fizikte halattır (`ROPE`: havadayken değince tutunulur, ↑↓ ya da zıplayıp yeniden yakalayarak tırmanılır, zıplayınca
  bırakılır), inmemiş karo boşluktur. Yanında kimse kalmayınca `stay` (2,5 sn) bekler, son `rattle` (0,6 sn) tıngırdar ve 80 px/sn
  ile toplanır; asılı olan ya da altında duran varken toplanmaz. Ölünce bütün merdivenler toplanır; hâl anlık görüntüde
  (`Snapshot.ladders`), çözücü yakındaki merdivenin inik boyunu ve bekleme süresini durum sayar (`solver.ts` `ladderKey`, kaba
  dilimler: merdivenli parça yavaş çözülür, parça başına bir iki merdiven yeter). Ölçü (`tests/mechanics*.test.ts` "yangın
  merdiveni"): inik merdivenin alt ucu yürüme satırının **en çok 2 karo** üstünde (zıplayan tutunur), toplanık hâlinin alt ucu
  **en az 4 karo** üstünde (inmeden tutunulmaz: merdivenin anlamı bu), sütunu boyunca katı karo yok. Merdivenin üst ucunun
  yanına sahanlık (`=`) koy: tırmanan oraya çıkar. Hatıra, pul, nazarı merdivenin sütununa koyma. Çizim `enemyDraw.ts`
  `drawFireLadder` (`render.ts` `drawLaddersHD`: demir korkuluk, kayan alt kol, tıngırtıda titrer); zemin önbelleğine girmez
  (`terrainDraw.ts` `tileOf`). Düzenleyicide de karo (`` ` ``), ses `audio.ts` `ladderRattle` / `ladderDrop`.
- `ı ğ` bambu yayı (Asya Defteri, Tokyo, Kyoto; `sim.ts` BAMBOO, FLING_CONTROL, 12 Aralık 2026): yayın yönlü akrabası. Karo
  bambunun tepesidir: tek karoluk, yalnız yukarıdan basılan sal (Platform axis `k`; gövde fizikte boşluk). `ı` sola eğik dikilir,
  **sağa** fırlatır; `ğ` sağa eğik, **sola** (şeritten okunur). Üstünde duran bambuyu eğer: `charge`
  **0,75 sn**'de dolar (sal 6 px eğildiği yana kayar, 10 px iner), dolunca titrer ve gıcırdar (`bambooCreak`), **0,5 sn** sonra
  kendiliğinden fırlatır. Zıplayan o anki eğilmeyle fırlar: dikey hız 340 → 450, yatay 120 → 230 px/sn (eğilmeyle doğrusal);
  gerilmişken (gıcırtıdan sonraki 0,5 sn) zıplayan "tam zamanında" ×1,08 (`perfect` olayı). Fırlayan 0,5 sn havada az döner
  (ivme ×0,15) ve tuşu bıraksa da kısa zıplamaya düşmez; sonra hava denetimi normal (karşı yöne basan ~5 karo kısaltır).
  Yön tuşuna basan saldan yürür, **yürüyerek inen fırlamaz** (bambu 0,12 sn'de doğrulur); dash da fırlatmaz. Ölçü (sal zeminden 1
  karo yukarıda, iniş sal satırının bir altında; `tests/mechanics*.test.ts` "bambu yayı"): hemen zıplayış **~4 karo** öte, 3,8
  yukarı · yarı eğilme (0,4 sn) **~7 karo**, 4,75 yukarı · kendiliğinden fırlayış **~10,5 karo**, 5,7 yukarı, 0,96 sn havada ·
  tam zamanında **~12 karo**, 7 yukarı. Bambunun önündeki ölümcül çukur **en çok 9 karo** (beklemek yeter, öğretici), **10-11
  karo** tam zamanında zıplayış ister (Zor); 12'den geniş koyma. Kısa sıçrama için öndeki iniş 4-7 karoda olsun. Atış yayının
  altı boş: salın önünde ilk 6 karoda en az **7 satır** baş payı (tavan, tabela yok), iniş yerinde düz zemin. Altında zemin
  olsun (gövde sal satırından aşağı ilk katı karoya dek çizilir, en çok 12 karo). Salın üstüne hatıra koyma. Çözücü
  bekleme makrosunda fırlatılanı inene dek uçurur, eğilmeyi ve gerilme süresini durum sayar (`solver.ts` `bambooKey`). Köpek salın
  üstünde oturur. Çizim `enemyDraw.ts` `drawBamboo` (`render.ts` `drawBamboosHD`): eğik, boğumlu, yapraklı yeşil gövde, iple
  bağlı kamış sal, fırlatma yönüne uçuşan kırmızı-beyaz kâğıt şerit; eğildikçe yaylanır, dolunca titrer, fırlatınca savrulup
  durulur. Ses `audio.ts` `bambooCreak` / `bambooFling`. Düzenleyicide `ı` "Bambu Yayı (Sağa)", `ğ` "Bambu Yayı (Sola)".
- `ü` uçurtma ipi (Asya Defteri, Pekin; `sim.ts` KITE, 12 Aralık 2026): halatın havadaki akrabası. Karo ipin ucundaki tutamaktır
  (`Kite.y0` = karonun tepesinin 2 px altı). Havadaki oyuncunun başı tutamağa değince (gövde ortası 7 px yakın) tutunur
  (`hang` 3), altında asılı kalır. **Yörünge haritadan:** hat tutamağın satırında, gideceği yöne `|` işaretine ya da katı karoya
  (tramvayın durakları: `#|IiX=78ş()[]{}D%G6,-/^v`) dek uzanır, en çok 30 karo; uçurtma hattın sonunda, durağın bir önceki
  karosunda durur. **Yön rüzgârdan:** `level.wind` varsa estiği yöne; yoksa hattın uzun yanına (eşitse sağa).
  Tutunulunca 260 px/sn² hızlanıp **72 px/sn** (4,5 karo/sn) gider; rüzgâr gidiş yönünde estikçe esintiyle ×0,25 kadar hızlanır
  (rüzgâr 120: ~100 px/sn). Yol bir **sinüs yayı**: tutamak uçlarda kendi satırında, hattın ortasında **2 karo** yukarıda. Sonda
  yolcusunu havada tutar (bekler). Zıplayan uçurtmanın hızını yanına alır (yatay 72+, dikey zıplama ×0,92 + yükselişin hızı;
  basılan yön ±40) ve 0,45 sn havada az döner; ↓ da bırakır (yalnız düşer), dash da bırakır. Taşırken oyuncu taşa girecekse
  elinden kayar. Bırakılan uçurtma **2 sn** bekler (son 0,6 sn kanat çırpar), sonra 96 px/sn evine döner; dönerken de tutunulur.
  Ölünce uçurtmalar evine döner. Ölçü: hat satırı (r) yürüme satırının (g) 2-4 satır üstünde (r = g-2: yerden sıradan zıplayış
  yetişir; g-4'e dek zıplamanın tepesi yetişir); hat boyunca r ve r+1 satırları boş (asılan gövde 14 px), hattın ortasında r-3'e
  dek baş payı. Yol süresi ≈ hat boyu / 4,5 sn (18 karo ~4,1 sn). Hattın sonu iniş kıyısının üstünde ya da bir karo önünde bitsin
  (uçurtma sonda durur: yolcu düz düşer ya da zıplar; zıplayan ~3 karo öteye gider). Hatıra hat boyunca asılı yolcunun gövde
  hizasına (r satırı) konursa uçarken alınır. Çözücü yakındaki uçurtmaların yerini, durumunu, hızını ve bekleme süresini durum
  sayar (`solver.ts` `kiteKey`, uçurtma yokken boş). Köpek hat boyunca oturur. Çizim `enemyDraw.ts` `drawKite` (`render.ts`
  `drawKitesHD`): kırlangıç (sha yan) uçurtma, kırmızı-altın-mavi kanatlar, iki uzun şerit kuyruk, sarkık (yolcuyla gerili) ip,
  tahta makara tutamak, rüzgâr çizgileri; hat boyunca soluk noktalar yolu gösterir. Ses `audio.ts` `kiteFlap` (tutunuş).
- `Ç` `İ` fünikiler (Valparaíso'nun ascensor'ları, Québec'in Funiculaire'i; `sim.ts` FUNI, Platform axis `n`, 18 Aralık 2026): 45° (1 karo
  yatay : 1 karo dikey) eğimli rayda giden, hep yatay kabin; binilen aracın (`-` `/`) eğimli akrabası. **Yazım:** satırdaki bitişik `Ç`
  karoları tek kabindir (**2-4 karo**, 3 önerilir); karo kabinin yeridir ve güverte karonun **alt kenarındadır** (altına zemin/istasyon
  taşı koy: güverte onunla aynı hizada, yürüyerek binilir). Hat köşegen boyunca kabinin **geri karosundan** (sağa giderken sol, sola
  giderken sağ karo) ilk `İ` karosuna dek uzanır; `İ` o karonun varacağı yerdir. Köşegen sırası: sağ-yukarı, sol-yukarı, sağ-aşağı,
  sol-aşağı; arada katı karo ya da 16 karodan uzak olamaz (yoksa kabin yerinde duran, ölü bir platform olur: `İ`yi unutma). Kabini
  üstteki istasyona koyup `İ`yi aşağıya yazarsan aşağı inen fünikidir. **Örnek** (sağa-yukarı, 2 karolu kabin, `P` kabinin solunda;
  `#` istasyon ve yamaç; hat altı boşluk/uçurum):
  ```
        İ              r-4   ← hat sonu: kabinin geri (sol) karosu buraya varır
         ##########    r-3   ← üst istasyon: sol yüzü kabinin hat sonundaki SAĞ karosunun sütununda
         ##########    r-2
         ##########    r-1
    ÇÇ   ##########    r     ← kabin (2 karo), P'nin sağında
  ####   ##########    r+1   ← alt istasyon zemini (kabin güvertesi bunun üstünde), arada 3 sütun uçurum: örnek yalnız yazımı gösterir, gerçek haritada fünikiyi zorunlu kılmak için aralığı 9+ karo yap
  ```
  Kabin satırı r ise güverte (r+1) satırının üstü (zemin satırı); `İ` (r-k) satırında ve k sütun sağındaysa üst istasyonun zemini (r-k+1) satırıdır
  ve bloğun sol yüzü `İ`nin sütunu + (kabin karo sayısı - 1) olur (örnekte k = 4, blok 7. sütunda). Bu örnek `tests/mechanics*.test.ts` "funicular" bloğunda çözücüyle geçilir.
  **Döngü:** durakta bekler → üstüne (oyuncu ya da eş) inilince `funiBell` ve **0,8 sn** kalkış sayacı (üstünde kimse kalmazsa sayaç
  sıfırlanır: yoldan geçen göndermez) → her eksende **64 px/sn** (köşegende ~90; 10 karo = 2,5 sn) hattın sonuna gider, en az 1 sn
  bekler → yolcusuz **2,5 sn** kalınca **96 px/sn** evine döner (yolda binen evine kadar taşınır). Yolculuğun ortasında inilirse kabin
  yolunu sürer; üstünden zıplayan kabinin yatay hızının **0,6** katını alır (yukarı giderken ayrıca platform kuralı: dikey hızın yarısı).
  Kabin taşa/tavana sürülürse oyuncu kabinden düşer (ezilmez); ölünce kabinler evine döner. **Ölçü (bölüm kuralı):** kabinin süpürdüğü hacim
  (güverteden 2 karo yukarı, kabin genişliği, hat boyunca) boş; yamaç basamaklıysa kabinin sağ-alt köşesinin hemen altı en çok yamaç satırı
  olsun (`n` karolu kabinde k. adımda `(x+n-1+k, ty+1-k)` taşı dolu, üstü boş; 1:1 basamaklı yamaç yürünür, yolu fünikiye bağlamak için
  yamacı uçurumla/duvarla kes). Hat en çok 16 karo (4 sn). Kabinin üstünde hatıra, tabela, kişi, ok hattı olmasın. Çizim `enemyDraw.ts`
  `drawFuniCabin` / `drawFuniRail` (`render.ts` `drawFunicularsHD`: ray, kiriş, ayaklar, ahşap kabin, çatı feneri; yaklaşana hat boyunca akan altın
  oklar, binince güvertede dolan ışık çizgisi ve hat sonunda kesik çizgili hayalet kabin). Çözücü kabinin yerini, durumunu ve sayacını durum sayar
  (`solver.ts` `vehicleKey`, `n` önekiyle); köpek hat boyunca oturur. Ses `audio.ts` `funiBell` / `funiGo`. `challenge.ts` zamanlama karosu: `Ç`.
- Sarkaç halatın ucu, önündeki **bayraklı kıyıdan** zıplayınca tutulmalı: uç kıyının en çok 2 karo üstünde, yatayda en çok 5 karo. Çözücü halatı daha yüksek bir basamaktan atlayarak geçebilir, geçmesi yetmez (Oaxaca: kıyıdan hiçbir anda tutulmuyordu, 8 ölüm).
- `ö` `Ö` sarkaç halat (Kopenhag Tivoli'nin salıncakları, Cartagena limanının gemi halatları; `sim.ts` SWING, `swingAt`, `World.swings`, `Player.hang` 4,
  18 Aralık 2026): tavandaki noktaya asılı, saate bağlı sallanan halat; bırakılan halat 0,6 sn yeniden tutmaz. **Yazım:** bir sütundaki üst üste aynı harfli karolar tek halattır;
  **en üstteki karo askı noktası** (karonun tepesinin 2 px altı; tavan taşını bir üstüne koy), en alttaki karo tutamağın dinlenme yeri;
  uzunluk = (karo sayısı - 1) × 16 px, **3-12 karo** (aksi kırpılır). `ö` saat 0'da dikten sağa, `Ö` ters evrede (sola) başlar (iki halka sırayla
  sallansın diye). **Örnek** (7 karolu halat, 14 karo boşluk):
  ```
       #########       ← tavan
            ö          ← askı
            ö
            ö          ← 7 üst üste ö = 96 px halat
            ö
            ö
            ö
  ####      ö      ####   (iki yanda platform, ortada uçurum; platformların üstü ~ halatın 2 karo yukarısı)
  ```
  **Hareket (saatten, rastgele yok):** θ = 0,95 · sin(ω·t + evre) rad (±54°), ω = √(560 / uzunluk px). Periyot: 3 karo 1,5 sn · 5 karo 2,1 ·
  7 karo 2,6 · 9 karo 3,0 · 12 karo 3,5. Tutamağın en büyük hızı: 127 / 180 / 220 / 254 / 298 px/sn; yatay salınım ±(uzunluk × 0,81)
  (7 karoda ±78 px, ~±5 karo). **Tutunma:** havadaki oyuncunun gövde ortası tutamağa ±14 px yan, başı tutamağın 18 px yukarısı ile 16 px aşağısı arasındayken
  (uçurtmadan cömert), `swingGrab` sesi; altında asılı gider, ← → yalnız yüzünü çevirir. **Bırakma:** zıplayınca tutamağın o anki teğetsel hızı
  (yatay ve dikey) + **140 px/sn yukarı** itiş ve 0,45 sn havada az dönme (basılan yön ±40 px/sn); ↓ itişsiz bırakır; dash hızsız bırakır (dash normal). Taşırken
  oyuncu taşa girecekse elinden kayar. **Menzil (en iyi bırakış, `scripts` ölçümü):** bırakış yerinden aynı seviyeye en çok 2,6 / 3,4 / 4,1 / 4,8 / 5,5 / 6,7 / 8,6
  karo (3,4,5,6,7,9,12 karolu halat); toplam geçiş ≈ salınım aralığı + atış: 7 karolu halatla **en çok 12-14 karo** boşluk (çözücü 14'ü geçiyor), 5 karoluk ile 9-10 karo.
  Halka karolarından zorunlu yol yapıyorsan boşluğu 12'den geniş yapma (zayıf oyuncu için) ve iki yanda platform en az 3 karo geniş olsun. **Boşluk payı:**
  halatın süpürdüğü sektör (askıdan yarıçap uzunluk, ±54°) ve asılı gövde (14 px) boş olsun; iniş platformunun üstü tutamağın en yüksek yerinden (uzunluk×0,41
  aşağıda) alçak olmasın. **Halat zeminin altına sarkmaz** (21 Aralık 2026, kullanıcı: Porto'nun 9 karoluk halatı "çok uzun diye tutunulmuyor"): tutamağın geçtiği her zeminin
  üstü, halatın en alt noktasında asılı gövdenin ayağının altında kalır; yoksa kenardan uzanınca asılı gövde taşa girer ve tutunma reddedilir. Askıyı yukarı al ya da halatı kısalt
  (askı noktası ile kalkış platformunun üstü arası en az uzunluk + 15 px; `tests/mechanics*.test.ts` "every city rope" bütün şehirlerde denetler, tutamağın en yükseğinin üstündeki taş duvar sayılır). **Çözücü:** `canBranch` asılı durumu (`hang` 4) dal sayar; halatın evresi yakında (uzunluk + 12 karo) 1/20'lik dilimlerle anahtara girer
  (`solver.ts` `swingKey`, halat yokken boş); zıplama zamanı ~0,1 sn ızgarasında denenir (bekleme makrosu 0,3 sn + zıplama gecikmeleri). Halatlı parça yavaşsa
  halat sayısını azalt (parçada bir iki halat). Köpek halatın çevresinde oturur. Çizim `enemyDraw.ts` `drawSwingRope` (`render.ts` `drawSwingsHD`: hasır halat,
  tavan askısı, ahşap tutamak; halat ara değerli saatten çizilir: titremez); ipuçları: sallanma aralığı soluk noktalar, tutulabilen alan (nabız atan halka,
  girince parlar, yukarı oklar) ve asılıyken "şimdi bırakırsan" yay noktaları + iniş halkası. Kahraman pozu `render.ts` `holdPose` (`KITE_GRIP`, gövde halatla hizalı).
  `challenge.ts` zamanlama karosu: `ö` `Ö` (halatın her karosu bir sayılır).
- `Ş` `Ğ` `ñ` `Ñ` `Ü` `Ä` ışık huzmesi ve dönen aynalar (mantık bulmacası; `sim.ts` BEAM, `World.lamps/mirrors/receivers/beams/lit/gateOpen`, `traceBeams`, 19 Aralık 2026):
  sabit bir lamba bir satırda ışın yollar, ayna ışını 90° çevirir, ışın alıcıya varınca alıcıya **en yakın** kapılar açılır, ışın tutunca açık kalır.
  **Harfler:** `Ş` lamba (ışın sağa), `Ğ` lamba (sola), `ñ` ayna `/` hâlinde, `Ñ` ayna `\` hâlinde başlar, `Ü` alıcı, `Ä` kapı (perde). Hepsi katı karodur
  (lamba, ayna, alıcı üstünde yürünür; kapı kapalıyken katı, açıkken boşluk). **Işının yolu:** lambanın hemen yanındaki karodan başlar, düz gider;
  ayna karosunun ortasında döner (`/`: sağ→yukarı, yukarı→sağ, sol→aşağı, aşağı→sol; `\`: sağ→aşağı, aşağı→sağ, sol→yukarı, yukarı→sol);
  **durur:** katı taş `#`, buz, ıslak taş, kilitli kapı, meydan kapısı, ok tuzağı, başka lamba, tahterevalli dayanağı ve harita kenarı; **alıcıya değerse** onu yakar ve biter;
  **geçer:** ışık kapısı, sandık, renkli/ritim bloğu, su, diken, bütün süsler (kapı ışını kesmez: ışın-kapı döngüsü yok). Toplam yol en çok `BEAM.maxLen` = 72 karo.
  **Dönüş:** ayna, üstüne **inince** (havadan yere ya da yürüyerek komşu aynadan bu aynaya basınca) çeyrek döner (`/` ↔ `\`); yerinde zıplayıp yeniden inmek
  yeniden çevirir; aynanın üstünde durmak ya da yürüyüp geçmek çevirmez; eş de çevirir, sandık çevirmez. Işın çevirme anında yeniden hesaplanır
  (yol önceden izlenir, yalnız ayna dönünce tazelenir; çeyrek dönüş çizimi 0,2 sn sürer, fizik anlıktır). `turnMirror` testlerde doğrudan çağrılır.
  **Kapı-alıcı bağı:** her kapı karosu, **en yakın alıcıya** (Manhattan karo uzaklığı; eşitlikte soldaki, sonra üstteki) bağlanır; alıcısı olmayan kapı hiç açılmaz
  (yazım hatası olur: her kapı grubunu çözücüyle kanıtla, `tests/mechanics*.test.ts`'teki gibi). Alıcı yanıkken kapıları açık, ışın kesilince kapalı;
  kapıda duran oyuncu/eş/sandık varsa kapı onlar çıkana dek açık kalır (kimse ezilmez). **Kayıt:** ayna durumu bayrakla saklanır (düğme gibi): ölünce
  son bayraktaki hâle, bayraksızsa yazılı hâle dönülür; meydan kapısından geçince yazılı hâle sıfırlanır.
  **Yazım kuralları (tasarımcı):** (1) ayna yürünen zemine oturur (tek bir `ñ`/`Ñ` karosu, zeminle aynı satırda ya da en çok 2 karo yüksekte), üstündeki 2 karo boş olsun
  (inilir); (2) lamba-ayna-alıcı hattı boş: ışın yolundaki sandık/oyuncu zararsızdır ama taş kestiği yer ışını bitirir; (3) kapı sütunu parçanın çıkışını **tepeye dek**
  kapatır (kaçarak geçilmez kuralı; boş yukarıdan zıplanmaz); (4) alıcı ışını **görünür** bir yoldan alır (ayna ile alıcı arasında taş olmasın; ışın çizilir, ipucu ışının
  kendisidir); (5) en yakın alıcı kuralı yüzünden bir parçada kapı sütunu **kendi alıcısına** başka alıcıdan daha yakın dursun (iki alıcıyı kapıya eşit uzaklıkta koyma);
  (6) alıcı ışının gerçekten varabileceği bir yere konur (taşla kapalı kovuğa koyma: çözülemez).
  **Örnek** (`tests/mechanics*.test.ts` "light beam"; 40 sütun, zemin 11. satırdan, çözücü ayna ile çözer, aynasız çözemez):
  ```
  satır 3          Ü           Ä          ← alıcı (10,3); kapı sütunu x = 20, satır 0-10 (tepeye dek)
  satır 4-9                    Ä
  satır 10   Ş P        Ñ      Ä     E    ← lamba (1,10) sağa; ayna (10,10) \ başlar: ışın aşağı, zemine gider; üstüne inince / olur, ışın yukarı alıcıya çıkar
  satır 11   ####################################
  ```
  **Menzil / ölçü:** tek yol 72 karo; ayna üstüne inme için gövde yüksekliği (1 karo ayna, 2 karo boşluk); ayna ile kapı arası serbest (hangi uzaklıkta olursa). **Çözücü:**
  yakındaki (32 sütun, 20 satır) ayna durumları ve açık kapı grupları durum sayılır (`solver.ts` `beamKey`, ışık yokken boş); aynayı çevirmek için zıplayıp inmek yeter
  (çözücü makroları zaten iner; yerinde zıplayıp tekrar inerek ayarlar). **Maliyet (ölçüm, çözülebilir harita, ayna sayısı 1/2/3 için 88/182/390 genişletme: her yakın ayna ~×2,1):** parçada
  **en çok 3 ayna**, haritada 6'yı geçme; birbirini etkileyen aynalar (aynı ışın yolunda) en çok 2. Ayna ışının hiç ulaşmayacağı yere konsa da (süs) yakındaysa durumu katlar: gereksiz ayna koyma. Köpek (Kovalamaca) ışınla ilgilenmez. Çizim `beamDraw.ts` (`drawBeamLamp`
  `drawBeamMirror` `drawBeamReceiver` `drawBeamGate` `drawBeamRay`: ılık 4 katmanlı ışın, akan kıvılcımlar, aynada parıltı; `render.ts` `drawBeamsHD`), ses `beamTurn` / `beamOn` /
  `beamOff`. Renk körü: ışın amber, durum (yanık/sönük alıcı, açık/kapalı kapı) şekille de ayrılır (yanık alıcı ışınlı güneş, kapalı kapı kalın kehribar çubuklar).
- `ï` `Ï` `ë` tahterevalli (zamanlı, dengeli bir geçit; `sim.ts` SEESAW, `World.seesaws`, `Player.seeOn/seeFall/seeSkip`, 19 Aralık 2026): bir tahta bir dayanak üstünde sallanır.
  Üstündeki ağırlık yüksek yarıyı yatırır, karşı uç bir karo yükselir; yüksek yarıya sert inen karşı uçtakini fırlatır, kendisi de karşı uca atılır.
  **Yazım:** dayanak `ï` (sol yarı alçak, sağ yarı yüksek başlar) ya da `Ï` (sağ alçak, sol yüksek); iki yanında **aynı satırda** `ë` tahta karoları, her yanda 1-4 karo
  (`SEESAW.maxHalf`), yarılar eşit olmak zorunda değil. Dayanak katıdır (yarılar arasında geçit değil duvar: üstünden zıplanır). **Alçak yarı** yazılan satırdadır (yüzeyi
  dayanağın üstüyle aynı hizada); **yüksek yarı** bir karo yukarıdadır: yüksek yarının üstündeki karo **boş** olmalı (oraya yüzey gelir; dolu ise o yarı yükselemez). Tahta
  tek yönlü platformdur (altından geçilir, üstünde durulur). Sandık yüksek yarının yüzeyine konacaksa bir üst satıra yazılır (alçak yarıdaysa tahta satırının bir üstüne).
  **Kural (saatsiz, deterministik):** (1) **Sert iniş:** yüksek yarıya yaklaşık **3 karo ya da daha yüksekten** düşen (düşüş hızı ≥ `SEESAW.hard` = 280 px/sn; 2 karo
  düşüş 250 px/sn: yumuşak; düşme hızı tavanı 300) oyuncu, eş ya da sandık o yarıyı anında alçaltır, öbür yarı yükselir: alçalan yarıdan inen oyuncu **karşı uca fırlatılır**
  (`launchX` 125, `launchY` 330 px/sn; ölçüm: 3,4 karo yükselir, aynı yükseklikte 3,2-4,4 karo ileri iner; 0,5 sn "fırlatma" boyunca zıplama bırakılsa da kesilmez, yön tuşu az döndürür),
  karşı yarıdaki **oyuncu/eş** `popY` = 300 px/sn ile yukarı atılır (~2,9 karo), karşı yarıdaki **sandık** yalnız bir karo kalkar. Fırlatılanın karşı yarıya ilk inişi
  yarıyı **yatırmaz** (`seeSkip`: karşıya konmak için basamak olur); sonraki inişler normal. (2) **Yumuşak ağırlık:** yüksek yarıda duran oyuncu/eş/sandık (hızı sertin altı) `seesawCreak`
  sesiyle **0,6 sn** gıcırdar (çizim titrer, aşağı oklar) ve yarı yatar (alt yarı ağırlığı taşıyıp 1 karo alçalır; karşı yarıdakiler 1 karo kalkar, fırlatılmaz); yarıdan inen önce iptal eder.
  (3) **Sandık ağır:** alçak yarıda duran sandık yumuşak yatışı engeller (sert iniş yine yatırır). (4) Yarıya kalkan biri tavana/taşa girecekse **yatış bekler** (kimse sıkışmaz).
  **Kayıt:** durum bayrakla saklanır; ölünce son bayraktaki hâle, bayraksızsa yazılı hâle döner; meydan kapısından geçince yazılıya sıfırlanır.
  **Örnek** (`tests/mechanics*.test.ts` "seesaw"; kenardan düşüp yüksek yarıya sert inmek 11 karo boşluğu aşar; tahterevallisiz çözülmez (tahta hem basamak hem fırlatma verir); satır numaraları testteki gibi):
  ```
   8   P
   9 ###########
  10 ###########                   E
  11 ###########           ############        ← sağ platform bir karo yukarıda (satır 11), sol platform satır 9
  12 ###########           ############
  13 ########### ëëÏëë     ############        ← tahta satırı 13: sol yarı (12-13) yüksek (yüzeyi satır 12), dayanak Ï (14), sağ yarı (15-16) alçak
  14 ###########           ############
  16 ###########~~~~~~~~~~~############        ← uçurumun dibi su
  ```
  Oyuncu soldan kenardan düşüp sol (yüksek) yarıya sert iner, sağa fırlar ve (dash ile) sağ platforma varır. **Ölçü (bölüm kuralı):** sert inişin menzili 3-4,5 karo, yüksekliği 3,4 karo:
  hedef platform en çok **bir karo yukarıda**, en az 3 karo geniş, fırlatma noktasından 3,5-5 karo ileride olsun; düşme yüksekliği (kenardan yüksek yarıya) **3-6 karo** (2'den azı yumuşak, kasıtlı kıl payı yok);
  yüksek yarının üstü ve fırlatma yayı (4 karo yukarı, 5 karo yan) boş. Fırlatılanın ilk indiği karşı yarı basamaktır (zeminle aynı yükseklikte) ama 0,6 sn sonra gıcırdayıp yatar: üstünde oyalanma
  gerektiren yer kurma. **Çözücü:** yakındaki (20 sütun) tahterevallinin alçak yarısı ve gıcırtı sayacı (0,15 sn dilimli) durumun parçasıdır (`solver.ts` `seeKey`, tahterevalli yokken boş);
  düşme makroları yarıya sert inip fırlamayı kendiliğinden dener. **Maliyet:** bir tahterevalli ~5 genişletme / 0,2 sn (ölçüm); parçada **en çok 2**, haritada 4'ü geçme; art arda
  zincirleme (fırlat→öbür tahterevalli) en çok 2. `challenge.ts`: dayanak `ï` `Ï` zamanlama karosu sayılır (tür olarak ikisi ayrı), tahta `ë` ve ışık parçaları (`Ş Ğ ñ Ñ Ü Ä`) engel sayılır (düz yol bozar, zamanlama karosu sayılmaz). Çizim `beamDraw.ts` `drawSeesaw` (iki düz tahta hafif eğik, tahta payandası, taş dayanak, menteşe; titreme ve oturma), ses `seesaw` / `seesawCreak`.
- `â` terazi (21 Aralık 2026; `sim.ts` SCALE, `World.scales`; `tests/mechanicsBalance.test.ts`): bir satırda bitişik `â` tek kefe (2-3 karo), yalnız üstünden basılır.
  Aynı satırdaki kefeler soldan sağa **ikişer** eşleşir (araları en çok 20 karo); eşi olmayan kefe kımıldamaz. Üstünde durulan kefe 40 px/sn iner, eşi aynı kadar çıkar,
  en çok **4 karo** (1,6 sn); boşalınca 13 px/sn ile dengeye döner (tam inmişten ~5 sn; ilk 1,5 sn'de yalnız 1,2 karo). Kefe zemine, dikene, suya ya da tavana (1 karo pay) gelince ikisi
  de durur: tam yol için A'nın altında 4, B'nin üstünde 5 boş satır bırak. Sona ~0,5 sn kala zincir gıcırdar, kefe titrer. Ölünce denge. Co-op'ta iki kefe de doluyken denge.
  **Kullanım:** A'yı çukura batır → aradaki basamaktan (dengedeki satırda `==`) ~2 sn içinde B'ye in → batmadan zıpla. **Ölçü:** zıplayış 3,1, zıplayış + dash 6,1 karo yükselir;
  dengedeki kefeden de yetişilen yer teraziyi gereksiz kılar. Yalnız teraziyle varılsın istenen sahanlık denge satırından **7 karo** yukarıda (yükselmiş B'den ~8 karoya dek yetişilir) ve
  altı oyuk olsun: yere inen duvar tırmanılır, terazi atlanır. Sandık kefede durmaz (içinden düşer). **Çözücü:** fark 16 px'lik dilimlerle anahtarda (`balanceKey`, 20 sütun yakında); batık terazi aramada öne geçer (`tilt`), kefenin altı güvenli geniş zemin olursa yine uzar: altını diken ya da su yap;
  parçada en çok 1, haritada 3 terazi; teraziyi ritim ya da ikinci saatli mekanikle aynı 20 sütunda çarpıştırma.
- `û` `Û` nefes bacası (21 Aralık 2026; `sim.ts` BREATH, `breathPhase`; `tests/mechanicsBreath.test.ts`): duvarların iç yüzü 2 sn açık (boşluk), 2 sn kapalı (katı). **Yazım:** her satıra
  `#û   Û#` (arada 3 boş karo): açıklık **5 ↔ 3**; kapalıyken her basış baca sekmesi (2 sn'de 20 karoya dek), açıkken havadan sekilmez, yalnız duvara değince sekilir. `#û  Û#` (2 boş) 4 ↔ 2
  kolay hâlidir: iki hâlde de her basış seker. Faz `û` sütunundan: **sütun mod 4** saniye ileri (0: önce 2 sn açık; 2: kapalı başlar); art arda bacaların `û` sütunu farklı kalan versin.
  Kapanmadan **0,7 sn** önce yüzler titrer, ışıldar, soluk sesi gelir; varacakları yer hep kesik çizgiyle görünür. Kimseyi ezmez: içindeki karo boş kalır, yolcu ortaya itilir (bayraktan
  doğan da); yine de bayrak, tabela, kişi yüz sütununa konmaz. Kapalı yüzün üstünde durulur, açılınca düşülür: tepedeki çıkış basamağı sabit taş olsun. Duvarlar tırmanıldığı için baca tek
  başına kapı değildir: açıkken düşülen yere diken değil güvenli dip ya da zaman baskısı koy; yüzler arkasında duvar olmadan asılıysa yalnız kapalıyken tırmanılır (gerçek kapı).
  **Çözücü:** 10 sütun yakındayken yarım saniyelik evre (8 dilim) anahtarda; sekme makroları kendiliğinden tırmanır. `challenge.ts`: `â û Û` zamanlama, kapalı açıklığı 1-3 olan yüzler baca sayılır.
- `é` `É` nöbet taşı (21 Aralık 2026; `sim.ts` GUARD_A): saat yok, tek bit dünya durumu. Başta `é` katı, `É` çerçeve; oyuncunun (co-op'ta ikisinin de) HER
  zıplayışı ikisini değiştirir. **Sayar:** yer, duvar, baca sekmesi, kanat halkası, halat / uçurtma / sarkaçtan zıplayarak bırakış. **Saymaz:** kulaç, yay, bambu, tahterevalli,
  teleferikten bırakış, dash, düşmana basış. Değişim zıplamanın ilk adımında: basılan taş ayağın altından gider, yerinde zıplayan aynı taşa inemez. Uyarı taşın
  kendisidir (dolu / çerçeve hep görünür), saatli uyarı yoktur. Katılaşan karo gövdenin (oyuncu, eş, sandık) içindeyse çıkana dek boştur. Doğunca ve meydan kapısından geçince
  `é` katı başlar: bayrak olağan zeminde dursun (`É` üstünde olmaz), bayraktan sonraki dizi "sıfır zıplayış"tan da çözülsün.
  **Ölçü:** olağan zeminde herkes yerinde zıplayıp sayıyı düzeltir; bulmaca zeminin bittiği yerde başlar. Diziyi taştan taşa `é É é` diye değişmeli kur (aynı takımdan iki taş art arda
  geçilmez); aralık en çok 3 karo. Atlanmasın istenen taşta iki katı nokta arası en az 9 karo. Sayıyı değiştiren araçlar: aradaki tek yönlü tahta (fazladan zıplayış), yay ya da bambu
  (saymadan geçiş), baca (kaç sekme?), çifte taş (`éÉ` yan yana). Bacanın duvarını nöbet taşından yapma: her sekişte duvar kaybolur. Perde olarak (tepeye dek sütun) zeminde tek başına bulmaca değildir
  (yerinde bir zıplayış açar). **Çözücü:** 24 sütun yakında nöbet taşı varken durum bir bit büyür; ucuz (iki taşlık çukur ~5 açılım). Köpek çevresinde oturur. Çizim `guardDraw.ts`, ses `guardFlip`.
- `ß` çan, `Š` çan kapısı, `ø` ipucu panosu (21 Aralık 2026; `game/chimes.ts`, `sim.ts` `chimeBody`): bir pano bir bulmacadır ve **3 ya da 4 çan** ister. Çan ve bitişik `Š` kümesi en yakın
  panoya bağlanır (yatay + dikey karo). Çanın biçimi grupta soldan sağa yerinden gelir (daire, kare, üçgen, yıldız); doğru sırayı **panonun genişliği** seçer (soldan sağa çan numarası, 1 en soldaki):
  üç çan `ø` 3-1-2, `øø` 2-3-1, `øøø` 2-1-3, `øøøø` 1-3-2; dört çan `ø` 2-4-1-3, `øø` 3-1-4-2, `øøø` 4-2-1-3, `øøøø` 1-4-2-3. Dokunmak yeter; yanlış çan ilerlemeyi siler, öldürmez;
  yanan çan yeniden çalınca bozmaz; çanda durmak bir kez sayar. Kapı bir kez açılınca ölünce de açık kalır; yarım dizi doğunca sıfırlanır.
  **Ölçü:** dokunma çizilen gövdeyledir (26 px): zeminin 1. ve 2. satırındaki çana yürüyen değer (yanlışsa üstünden atlanır), 3. ve 4. satırdakine zıplayan değer. Çanlar arası en az 3 karo, her yanlış çanın
  altından ya da üstünden değmeden geçilebilsin. Pano zeminin 2-4 karo üstünde, çevresi 2'şer karo boş; çizimi 3-4 karo geniş, karolarının ortasına oturur. Panoyu çanlardan önce, yolda göster; iki
  bulmacada kapı genelde kendi panosundan uzaktadır: ikinci panoyu birinci kapıdan, birinci panonun o kapıya uzaklığından daha uzağa koy (yoksa kapı ikinciye bağlanır). Kapı tepeye dek. Eksik bulmacayı `design-lint` ve `tests/mechanicsChimes.test.ts` söyler.
  **Çözücü:** 32 sütun yakındaki bulmacanın ilerlemesi (0-4) ve açık kapı durum sayılır: çanların olduğu odada arama ~4 katına çıkar; parçada bir, haritada en çok 3 bulmaca. Pano okunmadan deneyerek de çözülür (3 çanda en çok birkaç
  deneme): asıl zorluğu çanlara ulaşma yolundan kur (nöbet taşı, halat, ritim). `challenge.ts`: `é É` zamanlama karosu, `ß Š ø` engel sayılır.
- **Hâl kapıları ve altı yeni mekanik (22 Aralık 2026; `game/states.ts` sabitler, `sim.ts`, çizim `stateDraw.ts`; `tests/mechanicsStates.test.ts`).** Bitişik kapı karoları (önce dikey sütun, tek satırsa yatay şerit)
  tek kapıdır; gövde ortası girince bir kez işler, çıkıp yeniden girince yine işler. Kapı atlanamasın: geçidin bütün yüksekliğini (zeminden tavana) kapla. Duvarın içine ya da bayrağın üstüne kapı koyma.
  - `à` **ters yerçekimi:** geçen tavana düşer; kapı her **girişte** çevirir (çıkıp yeniden giren düzelir; elle oynayan Uyuni'de dört kez bundan öldü: yatay kapının tabelası "yön tuşunu bırakma" der), bu yüzden ters yürüyüş isteniyorsa altta en az 10 karo diken olur; tavanda koşu, zıplama (aşağı doğru), dash, baca yerdekiyle birebir aynı ölçüde, harita baş aşağı okunur. Ters yürüyenin zemini taşın **altıdır**: orada `v` diken gibidir, `^` da öldürür.
    Tek yönlü tahta, platform, sandık, halat, su, yay ters yürüyeni taşımaz; plakaya basamaz (`_` ve `á`). Üstü açık yerde göğe düşüp kaybolur: ters bölgenin üstü hep taş tavan, tavan boşluğu = çukur (en çok 3 karo).
    Bölge ikinci `à` ile biter. **Ters bölgeye bayrak koyma** (bayraktan hep düz doğulur). Kapıdan sonra 3-4 karo güvenli iniş; düşülen yer görünür olsun.
    **Okunurluk (23 Aralık 2026, kullanıcı: "çok az daha anlaşılabilir, göz yormasın").** Kapı arması geçince ne olacağını gösterir (düşülecek yöne ok; boyda içe
    küçülür, dışa büyür), yaklaşınca noktalı yol ve ışıklı bant düşülecek yeri verir. Ters yürürken kadraj çizgisi üsttedir (`CAM.invLine`), dönüşte tek harekette
    gider. Hâl yazısı yolcuyla birlikte gider, ipucu kartı tavandaki yolcuyu örtmemek için alta iner. Küçükken plakaya basan ya da büyükken deliğe dayanan nedenini okur (`sizeHint`).
  - `ò` **küçülme:** gövde 12×14 → 8×9. Küçük: 1 karoluk `ó` deliğinden geçer, `Ó` yaprakta yürür, yavaş düşer; zıplayış **2,3 karo** (büyük 3,2), düz mesafe aynı (4 / dash'le 6,5); plakaya basamaz (`_` ve `á`). Delikte büyünmez.
    `ó` büyük için duvardır (kısa kesintisiz tünel, 1 satır; ağzında zemin aynı satırda). `Ó` büyüğü hiç taşımaz: düşünce ölmesin istiyorsan altını geri dönüşlü yap. Bayrak boyu saklar. Soru: hangi iş büyük, hangi iş küçükken? Büyüme kapısı ulaşılır yerde.
  - `í Í` **kutup**, `ì Ì` **mıknatıs taşı:** aynı işaret iter, zıt işaret çeker. Taş, kendi sütununda yukarı ve aşağı 6 karo etkiler, araya giren katı keser. Aynı kutup zemindeyse yolcu taşın üstünden **5 karo** yukarıda (ayak) asılı kalır ve yanlara yürür;
    zıt kutup tavandaysa altına yapışıp koşar (taşın altı 6 karo içinden çeker; Aşağı bırakır). Zıt kutup zeminde ağırlaştırır (alçak zıplar), aynı kutup tavanda aşağı iter. Kutup bir sonraki kutup kapısına dek sürer, bayrakta saklanır: kapıdan önce mıknatıssız
    çözüm olmasın, yanlış kutupla ölünce doğru kapıya dönülebilsin. Alan boyunca tavanla mıknatıs arası ≥ 7 satır. Asılıyken zıplanmaz; alandan çıkınca düşer. Bir geçişte 8-14 mıknatıs taşı yeter, araya 2-3 karoluk kutup değişimi koy.
    Havadaki kutup kapısı ikinci alanın ilk sütununda durur (bir sütun önce olursa yolcu eski taşa çekilir). Yanıltıcı kapının gerisinde rengi geri veren kapı olsun, yoksa kapandır.
    Tavan mıknatısının hemen altına ritim kalkanı koyma: asılı yolcunun üstüne kapanmaz, bulmaca atlanır (Cenevre).
  - `á` **yankı plakası**, `Á` **yankı kapısı:** plakada ne kadar durulursa kapı **2,4 sn sonra o kadar** açık kalır. Kapı en yakın plakaya bağlanır. Plakadan kapıya yol **1,2-2,2 sn** (12-20 karo düz koşu, arada bir engel) olsun; gereken bekleme 0,8-2 sn.
    Bekleme kendiliğinden zorunlu olmaz: kapıya yaslanıp bekleyen de geçer. "Önce bekle sonra koş" isteniyorsa kapının önü çukur kıyısı olsun, durulacak yer kalmasın (Pisa). Plakadan sonra geniş düz zemin çözücüyü patlatır: hemen ardına çukur ya da kapı koy. İki plaka-iki kapı: ilkinin yankısı çalarken ikincisine basılır. Kapı tepeye dek (üstüne `#`), içinde biri varken kapanmaz. `Á` vagon ve platform hattında durak sayılmaz: soluna `|` koy. Büyük ve düz yolcu ister.
  - `õ` **çözülen köprü** (`game/contraptions.ts` ROPE_BRIDGE): basılan uçtan 0,4 sn sonra 84 px/sn ile kopar (koşu 100), boşalınca 2,5 sn'de yeniden örülür. Üstünde durulacak iş (plaka, kişi, tabela) koyma; altı geri dönüşlü ya da öldürücü olsun.
  - `°` **jimnastik çubuğu** (BAR): havada 20 px yakınından geçen tutunur, 1,25 sn'de bir döner, zıplayınca teğet yönünde 360 px/sn çıkar. Tek çubuk 11, üç çubuk 21 karoluk uçurumu geçirir (çözücü testi). Çevresinde 2 karo boşluk bırak: taşa değen elinden kayar.
  - `ù Ù ÿ` **havuz**, `ý Ý` **vana** (POOLS): vana en yakın havuzun suyunu değiştirir (`Ý` dolu başlar), `ÿ` şamandıra suyla taşınır; seviye bayrakta saklanır. Her iki seviyeden de çıkış yolu olsun.
  - `þ` **devrilen sütun** (PILLARS, 2-12 karo): dash ile gidilen yöne devrilir, ucu karşı kıyıya oturursa kalıcı köprü olur, yoksa 2 sn'de doğrulur. Boyu = uçurumun genişliği + 1. Ters yanından devrilince de geri dönülebilmeli. Vuruş ayağın 14 px altına dek sayılır (`PILLARS.reach`: alttan zıplayıp vurmak da olur). Köprü yalnız öbür yandan vurulunca kuruluyorsa altın yay ve vuruş ipucu o yanı gösterir; önü kapalı sütun `pillarStuck` ile "Öbür yandan vur" der (29 Aralık 2026, kullanıcı: Napoli).
    Devrilirken ayak yeri katı kalır (yolcu önündeki boşluğa giremez), yatan sütunun ucuna yürüyen üstüne çıkar; ilk sütunun yanında vuruş hayaletle gösterilir (28 Aralık 2026).
  - `å` **top**, `ã Ã` **pota** (sabit, raylı), `Å` **tabela**, `Ð` **spor kapısı** (`game/sports.ts`): top elindeyken dash tuşu atar (`BASKET`; zıplamanın tepesinden daha uzağa). Hepsi en yakın tabelaya bağlanır; bütün potalar vurulunca kapı kalıcı açılır.
    Yerden 3 satır yükseğe 5 sütundan girer. Elinde top olan dash atamaz: sınavın içinde dash gerektiren yol koyma. Kapı tepeye dek kapalı olsun. Yeni spor türü `TURLER` (fizik) ve `sportDraw.ts` `LOOKS` (çizim) kaydına girer.
  - **Öteki sporlar** (aynı dosya). Her parça **kendi türünün** en yakın tabelasına, `Ð` ve `ķ` en yakın tabelaya bağlanır. Kaçan top ve bozulan tur yalnız zaman alır; tamamlanan sayı ölünce de kalır. Eksik parçayı `sporProblem` söyler (`city-quick.ts` tasarım adımı).
    Aşağıdaki kesitler çözücüyle tam ve zayıf oyuncuda, aynasında ve `verify-enemies` botuyla geçti; her birinde `Ð` sütunu tepeye dek çıkar.
    `ķ` **gezen engel** (ENGEL): yalnız topu keser, yolcuyu durdurmaz; bowlingde halatlı takoz, hokeyde kaleci. Yazıldığı yerden başlar, satırında iki `|` ya da sütununda iki `:` arasında gezer; dikey yolu üç dört satır yap (ikiden azı hep kapatır).
    Dikey engel yerde giden topu ancak **alt `:` oyun satırının bir altındaysa** keser: kulvarı yükselt, `:` kulvarın alnına gelsin (Kuala Lumpur 3. parça) ya da buzlu zeminin altına koy (Montreal). Aşağıdaki kesitlerde alt ray oyun satırındadır:
    kaleci topun üstünden geçer, sınav yalnız alıştırmadır; asıl sınavda engel topu en az bir kez durdurmalı (engelsiz ve engelli süreyi kıyasla). Engel atış yerinden 4-5 karo ötede, üstü alçak tavan. Pakın vuruş yeri buz (`I`) olmasın: yolcu durup nişan alamaz.
    Şehrin ilk sınavından önce ana yolda isteğe bağlı küçük bir hedef bırak (ödülü hatıra değil, alıştırma): Los Angeles'ta oyuncu atışı kapıya gelmeden öğrendi.
    - **Bowling** `æ` top, `ł` lobut, `Æ` tabela: dash topu yerde 260 px/sn yuvarlar (düz zeminde 39 karo). Top yuvasından en çok **3 karo** taşınır (altın faul çizgisi), engeli çizginin en az 2 karo ötesine koy. Bir atış en çok **6 lobut** devirir, 7 ve fazlası ikinci atış ister. Çukuru yol üstüne koyma: top düşer.
      ```
         ÆÆÆ
                  :       Ð
                          Ð
                  ķ       Ð
      P   æ       : ł ł ł Ð  E
      ########################
      ```
    - **Hokey** `ħ` pak, `Ł` kale (2 karo yüksek, ağzı paka bakar), `Ħ` tabela: dash paka çarpınca düz gider (330 px/sn, 32 karo), **yukarı çapraz** dash kaldırır (tepe 2,6 karo, 9,6 karo ötede yere iner; 1,2-8 karo arasında yerdeki kalecinin üstünden aşar). Yürümek oynatmaz. Dikey kaleci zamanlama, yatay kaleci kaldırma sorar;
      kaldırmada kale paktan 9-13 karo ötede olsun. Pakın iki yanında 3'er karo düz yer bırak (dash orada başlar). Kale başına bir gol.
      ```
         ĦĦĦ                             ĦĦĦ
                  :       Ð                                Ð
                          Ð                                Ð
                  ķ       Ð                                Ð
      P    ħ      :    Ł  Ð  E         P    ħ    |ķ  |  Ł  Ð  E
      ########################         ########################
      ```
    - **Masa tenisi** `ŧ` robot, `Ŧ` tabela (**genişliği = gereken karşılık**, 3 iyi): robot kapıya sırtını döner, 7 karoluk masası kendisiyle çizilir (karo değildir), 2,4 sn'de bir servis atar. Yolcu altın halkada (robottan ~9 karo) durur, topun çevresi parlayınca dash: pencere **0,32-0,4 sn**, servisten 0,6-0,9 sn sonra; her karşılıkta top hızlanır.
      Robotun önünde 11 karo düz zemin ve 3 karo boşluk şart; servisin yoluna duvar, ok, düşman koyma (top onlara bakmaz).
      ```
            ŦŦŦ           Ð
                          Ð
                          Ð
      P                 ŧ Ð  E
      ########################
      ```
    - **Sek sek** `œ` kare, `Œ` tabela (**genişliği = tur**, tek sayı ver: son tur kapı yanında biter): yan yana karolar tek karedir; 1 karo **tek ayak** (en çok 1,5 sn durulur), 2+ karo **çift ayak** (dinlenme). Sıra soldan sağa, ikinci turda sağdan sola. Çizginin dışına, taşlı kareye ya da sırasız kareye basmak yalnız o turu başa döndürür.
      Taş uçlardaki iki kareye düşmez; komşularının arası **≤ 3 karo ve ≤ 1 satır** olan karelere sırayla düşer (en az ikisi böyle olsun). Kalıp: iki uç 2 karo, ortadakiler 1'er karo, araları 1'er karo. Zeminde yazılırsa taş, altı boşsa tek yönlü tahta olur; havadaki dizinin altı geri dönüşlü zemin olsun, diken koyma.
      ```
            ŒŒŒ           Ð
                          Ð
                          Ð
      P                   Ð  E
      ####œœ#œ#œ#œ#œ#œœ#######
      ```
    - Tabela metinlerinde ne yapılacağı bir cümle: "Takoz kalkınca yuvarla", "Kaleci yerdeyse pakı kaldır", "Halka parlayınca vur", "Taşlı kareyi atla". Bir parçada tek spor; iki sınavı yan yana koyacaksan araya kendi kapısını ve bir bayrak koy.
  - **On şehrin mekanikleri (24 Aralık 2026; `game/wonders.ts` kurallar ve sabitler, `sim.ts` kancalar, `wonderDraw.ts` çizim, `solver.ts` `harikaKey`; `tests/mechanicsWonders.test.ts`).** Hepsi motorda ölçüldü; eksik eşi `harikaProblem` söyler (city-quick hatası).
    Taşıyanlar (`ž č Č ē ŝ`) bırakınca **dash yenilenir**; yolcu taşınırken düşmana ve dikene yine açıktır. **Yolculuk gözle izlenir hızda kalır** (29 Aralık 2026, kullanıcı: "Oslo'daki kayma çok hızlı, böyle şeyleri de düzelt"): taşıyanın gidişi en çok ~3 koşu hızı (300 px/sn); uzağa atan güç bırakınca verilir, yol boyunca değil.
    - **Kayak rayı `ž`** (Oslo): sütun başına bir karo, komşu sütunda en çok 2 satır, en az 4 karo; yolcu karonun ÜST kenarında kayar, üstünde 2 karo boşluk ister. Üstten inince biner (alttan içinden geçilir), biriken hız 125-350 px/sn (uçta fırlatan), yolculuk 112-225 (`railPace`), aşağı ya da dash bırakır. Yolu kapanınca (perde, nöbet taşı) düşmez: engelin önünde tutunur, açılınca aynı hızla sürer (29 Aralık 2026, kullanıcı). Rayı altı ölümcül yerde katı duvara bitirme.
      Uçta düz 3 karodan zıplayış: iniş yoksa **+4**, 4 karo inişten sonra **+10**, 8 ve fazlasından **+11** karo (tepe 2,6). Uç 45° kalkıksa +7 karo ama tepe 3,6. Aynı ray hem kısa hem uzun atlatır: soru "nerede bırakmalı".
    - **Top `č` `Č`** (Valletta): 13 px yakına giren tutulur, 4 sn'de kendisi atar. Atış **11 karo düz** (45°'de 7,8 yana + 7,8 yukarı), sonra hızın %80'i (uçuş 300 px/sn): 45°'den çıkan aynı hizaya **+13,5** karoda iner, dik atış 12,8 karo yükselir. `Č` 0,5 sn'de 45° döner, `č` -60°..60° tarar (alta atmaz).
      Uçarken başka topun içinden geçen onda durur; ilk 0,4 sn aynı top tutmaz. Yolun üstündeki taş uçuşu keser. Yanlış açının altında geri dönüş olsun.
    - **İzafiyet `ī`** (Bern): iki sınır arasında yolcu **yerde ve duruyorken** saat, platform, ok, düşman, ritim durur; havadayken akar. Hareketli platformda duran için de durur (platform taşımaz): karşıya ancak yürüyerek ya da zıplayarak geçilir; bölgeye 0,1 sn'lik adımlarla "zaman harcama" bulmacası kur.
      Bölge en çok bir ekran (20-24 sütun), sınırların dışı güvenli zemin; bölgenin çıkışı bekleyerek açılan bir şeye bağlıysa içeride ileri geri yürüyecek yer bırak.
    - **Baloncuk `ē`** (Karlovy Vary): 54 px/sn yükselir, yana 80 px/sn (5 karo/sn), 5 sn → **~17 karo**. Zıplayınca patlar ve tam zıplatır (+3 karo), dash patlatıp atar. Dikene değince yolcunun yerine patlar, 0,4 sn korur (diken tavandan sonra düşülecek yer zemin olsun). 2,2 sn'de yeniden belirir. Yükseliş yolu en az 2 karo geniş.
    - **Boya** (Guanajuato): üç bit; boya yalnız eklenir, `ų` siler. Kapı da zemin de **tam** renk ister; rengi tutan içinden geçer ve üstünde DURAMAZ (zemin olarak renkli taş = ters soru: hangi rengi almamalı). Bayrak rengi saklar: bayraktan sonra o renkle çözülebilsin, yakınında çeşme olsun.
      Kabın üstünden atlanabilsin mi atlanmasın mı bilerek seç: dar geçitteki kap zorunludur. Boyalı duvar en üst satıra dek.
    - **Rüzgâr gülü `ŵ`** (Ushuaia): her değiş bir adım (durgun → sağ → sol → durgun), ayrılmadan yeniden çevirmez; havada asılı olanın tepesindeki kuşa değmek de sayılır (`VANE.top`, 36 px), yerdekinin üstünden atlanır; yelkenli taşlı şehirde (Ushuaia) bu pay yoktur, güle değmeden geçmek oranın bulmacası. Normal zıplayış 4 karo; arkadan rüzgârla **5,9**, karşıdan **2,2**. Yelkenli taş 64 px/sn (4 karo/sn) rüzgâr yönüne gider, `|`da bekler, durgunda durur. Bayrak yönü saklar.
      Geçidin ortasındaki gül kaçınılmazdır ve geri dönünce yine çevirir: üstünden atlanabilen gül seçim, dar geçitteki gül zorunlu adımdır. Ölünce yelkenli taşlar evine döner.
    - **Kanca `ŝ`** (San José): menzil **6,75 karo**, bakılan ya da basılan yönün ±80°'si, arada taş olmayacak. Çeker, sonra gittiği yana savurur: halkadan **+5,5** karo ötede yine halka hizasına inilir, tepe 2 karo (tam altından çekilen yalnız 1,6 karo gider). Dash hakkı harcanmaz, yenilenir.
      Halka zinciri 8-10 karo aralıkla akar. İki halka birden menzildeyse yön tuşu seçer: seçim sorusu buradan doğar. Halkanın çevresinde 1 karo boşluk.
    - **Yansı `ĭ ĩ Ĭ`** (Agra): yansı x' = 2·eksen − x, **aynı yükseklik**; nilüfer yansının gövde ortasıyla eşleşir (±11 px, ±15 px): yolcunun durabildiği ya da zıplayıp geçebildiği yüksekliğin aynasına koy. Yolcu nilüfere kendisi değerse olmaz. Yanan nilüfer ölünce de yanar. Eksen 24 sütundan uzaksa yansı yok.
      Eksenin iki yanı farklı arazi olsun (yolcunun basamağı görünsün, yansınınki boşlukta kalsın): soru "ben nerede durursam o oraya varır". Her eksene kendi kapısı; iki eksen 30+ sütun arayla.
    - **Buz bloğu `Ō`** (Harbin): yalnız **yatay dash** kaydırır (230 px/sn), taşa ya da bloğa dayanınca karoya oturur, çukurun üstünden geçerken düşer (1 karolu çukura da), en üst su karosunda yüzer (yüzeyle bir hizada zemin olur), dikenin üstüne düşünce örter. Yolcu üstüne çıkar, bloğa zıplar.
      Durduracak çıkıntıyı sen koyarsın. Yanlış hamle her zaman `ō` ile geri alınır: `ō` çıkmaza düşülen yerden de erişilir olsun (45 karo içindeki bütün blokları kurar). Bayrak blok yerlerini saklar, bu yüzden bayrak yarım bulmacanın ortasına konmaz.
    - **Ateş ve fener `ŋ Ŋ`** (Chiang Mai): ateş **7 sn** (düz koşuda ~40 karo), dash ve su söndürür; ateşin üstünden yeniden geçmek süreyi tazeler. Fener değince yanar, 46 px/sn (**~2,9 karo/sn**) yükselir, tepede 2,6 sn bekler, 70 px/sn iner ve söner; inerken de yeniden yakılır. Bir alev birden çok feneri yakar.
      Ateş yolunda dash isteyen boşluk olmaz (ya da bilerek: ikinci ateş öbür yanda). Fener en az 2 karo geniş, tırmanışı en çok 10 karo, üstünde yolcu + 2 karo boşluk.
  - **Harikaların mekanikleri (27 Aralık 2026; `game/marvels.ts` kurallar ve sabitler, `sim.ts` kancalar, `marvelDraw.ts` çizim, `solver.ts` `marvelKey`; `tests/mechanicsMarvels.test.ts` her birinin en küçük çözülür haritasını taşır).** Eksik eşi `marvelProblem` söyler (city-quick hatası).
    Balon ve mochi bırakınca dash yenilenir. Hepsi ölünce ve bayrakta doğru yere döner; bayrak altını, ipi, dublörün yerini ve açılan kapıyı saklar.
    - **Şemsiye `ū`** (Selanik): 9 sn; düşerken zıplama basılıysa 36 px/sn süzülür. Aynı hizaya uçuş: şemsiyesiz 3,9 karo (dash 6,9), şemsiyeyle **11** (dash 13,6), `wind: 45` ile **12,9**, `wind: 90` ile **14,7**. Demek ki 8-10 karoluk boşluk şemsiyeyi zorunlu kılar. 9 sn içinde varılacak bir sonraki şemsiyelik ya da güvenli zemin olsun. Tavan alçaksa süzülüş kısalır: üstünde 4 karo boşluk. Süre kapalıyken de akar. Uçuş uzun bir tırmanıştan sonra başlıyorsa tepeye, şemsiyeliğin yanına bayrak koy (elle oynanan Selanik: 14 ölüm iki kulenin baştan tırmanılmasındaydı).
    - **Altın `ġ Ġ ņ Ņ`** (Bogotá): zıplama ×0,72 (**1 karoluk basamak rahat, 2 karo olmaz**), koşu ×0,86, rüzgâr ve termal etkilemez. Plaka yalnız altınla çöker, kapı kalıcı açılır. Kâse altını alır ve yerine döndürür: yükle geçilemeyen çıkış ile yüksüz açılamayan kapıyı kâse ayırır. Altını olan yolda 2 karoluk basamak çıkmazdır: kâse o basamaktan önce olsun.
    - **Balon `ő Ő`** (Albuquerque): yükseliş 66, alçalış 46, yana 88 px/sn (5,5 karo/sn), 9 sn. Katman sınırı kalkış yerinin **3 karo üstü**: üstünde bir yana, altında öbür yana gider. Uçuş koridoru en az 5 karo yüksek; varış, hedef yönün katmanında olsun. Dash indirir. 2 sn sonra yerine döner.
    - **Mochi `ń`** (Nara): yan yüzüne ve altına yapışılır (üstü düz zemindir), 4,6 sn; tavanda 46, yanda 40 px/sn (**tavanda en çok ~11 karo**). Baş 8 px kala da tutar (`MOCHI.reach`), yanından aşağı kayan ya da en alt karoda hamura doğru basan altına döner, aşağı tuşu düşürmez, kalan süre halkayla görünür; ilk hamur kenara en çok 1 karo uzakta başlar, 2 karoda elle oynayan giremedi (30 Aralık 2026). Zıplayınca 165 px/sn yana atar. Art arda mochi parçaları arasında 2-3 karo boşluk; altındaki tehlikeye 3 karo pay.
    - **Kilit taşı `ť`** (Mostar): üstüne **en az 6 karo** yüksekten düşmek ister; kırılınca hız kesilmez, alttaki ikinci taş da kırılır. Zıplamayla yetmez, ama düz yerde **zıpla + yukarı dash** (~6,1 karo) kırar: kısa yol olmasın istiyorsan taşın üstüne alçak tavan koy ya da taşa ancak yüksekten varılsın. Kırılmaması gereken `ť` köprüsünün iki başı bir basamak yüksek olsun (Mostar: kenarda duran köprüyü yıkıp anahtarla kalıyordu). Soru "bunu nereden düşerek kırarım". Hemen altında gelgit suyu (`W`) olan taş kırılınca yerini su doldurur. Kırılan taş ölünceye dek kırık kalır; alta düşülen yerden geri çıkış ya da ilerleyiş olsun.
    - **Dantel makarası `ļ`** (Brugge): art arda değilen iki makara aynı satırda (yürünür) ya da aynı sütunda (tırmanılır), en çok **14 karo** arayla, arada taş olmadan. Yeni ip eskiyi söker: üç dört makarada "hangi sırayla" sorusu. İlk iki makara gerekli ipi yolcu yerdeyken gerdirebilsin; ipi sökülen yolcu çıkmaza düşmesin. İlk makara ip vermez: zincirin ilki basılan zeminde dursun. Ölümcül boşlukta 5 karo ara rahat, 6 karo dash ister. Aynı sütundaki iki makaranın yanından düşen yolcu ipi havada gerer (kestirme mi, hamle mi, bilerek karar ver); sudan yukarı dash yüzün 3 karo üstüne yetişir. İpten çalınacak çan ipin 7 satır üstünde olsun, 3-5 satırda geçerken kazara çalar (Brugge, 27 Aralık 2026).
    - **Taş yılan `Ź ź`** (Mérida): yol en az 7 karo, gövde 5 karo, **5,2 karo/sn** (yolcudan biraz yavaş); yolun sonunda 5 sn bekler, sonra başa döner. Yol köşe dönebilir; yukarı tırmanışta komşu karolar basamak olur (en çok 2). Yolun üstünde ok ya da alçak kiriş ritmi değiştirir.
    - **Okçu yayı `ĵ Ĵ`** (Paro): ok 128 px/sn uçar, 30 px uzunluğunda tahtadır, duvara saplanınca 2,4 sn durur, son 0,6 sn titrer. Yayın karşısında ok saplanacak düz duvar; uçan ok yolcuyu taşır (6 karo/sn'den hızlı). Yaylar kendi sırasıyla 0,9 sn arayla atar: üst üste üç yay basamak olur.
    - **Vitray `ř Ř`** (Şiraz): ışık iki `Ř` arasında 70 px/sn gidip gelir, yarı genişliği 44 px (**~5,5 karo** aydınlık). Karo yalnız ışıkta taşır. Işıkla yürünür, durulmaz; iki uçta da güvenli zemin. İki ışık ters yönde kesişince aktarma sorusu doğar.
    - **Dublör `ď Ď ś Ś`** (Mumbai): yıldıza değen dublörle yer değiştirir, dublör yıldızın yerinde kalır (altı boşsa düşer, zemine konar). İşaretin üstünde yolcu ya da dublör durdukça kapı açıktır: önce kendini nereye bırakacağını düşün. Yıldız yeniden kullanılır; geri dönüş için her odada ikinci yıldız ya da kolay yol. En çok iki dublör arası 40 sütun.
  - Parça bayrağı parçanın 0. sütununda dursun; 1. sütunda `part-lab` ve `verify-part` parçaları bir kaydırır (Mostar, 27 Aralık 2026).
  - **On şehrin ortak dersleri (28 Aralık 2026).** Birlikte çalışan yayların ok uçuşu ve bir parçadaki ışıkların aralığı eşit olsun: evreler birlikte döner, bekleme kısa kalır (yoksa çözücü de şişer).
    `Ř` yolcunun en çok 9 satır üstünde; cam, kendi ışığının iki ucu arasındaki sütunlarda. Okun saplandığı duvarın önündeki tek `;` sütunu tırmanmayı keser.
    11 karo kesintisiz duvarda zayıf oyuncu takılır: araya bir çentik koy. Bacanın içinde sayılan bayrak koyma (Mumbai). Mekaniğin gerekli olduğunu `part-lab --sil` ile göster; kapıyı değil mekaniği sil.
  - Bunların ilk karşılaşma kartları `game/tips.ts`'te. Yeni mekaniğin kartı ilk kullanan şehirle eklenir: haritada olmayan mekaniğin kartı testten geçmez.
  - Kum saatini yalnız ritim kalkanı açıkken varılan yere koy: kalkan kapalıyken de alınabiliyorsa çözücünün durum sayısı üç dört katına çıkar (Cenevre: 3997 → 1113 açılım).
  - Gelgit gölünde tek kum saati ya gereksiz ya haksız kalır: araları ~3 sn yüzme olan iki saat koy (Dunhuang, Hilal Gölü). "Saat gerekli mi" denemesini (saati silip çözdür) birkaç evrede yap; tek evre yanıltır.
  - İki yankı kapısının arasındaki hafıza taşından düşen kapana kısılır: altta geri dönüş yolu bırak; kuru zemin ezberi atlatır, alçak su atlatmaz (Kanazawa). Çekiç `Y` hafıza taşında durmaz, üstüne koyma.
  - `verify-enemies` botu izinde boyu tutmaz: aynı noktadan hem büyük hem küçük geçen yolda şaşırır, yolları ayır (Bakü).
  - Yankı ve mıknatıs (Şian'da ölçüldü): üstünden atlanabilen yankı plakasında `verify-enemies` botu kapıda bekler, geri dönmez; plakanın üstüne 2 karo boşluklu alçak çatı koy. Plaka çukurun son karosundaysa arama çok küçülür (900+ → 47 açılım).
    Sola giden bacağa yankı ya da ritim koyma (çözücü sağa öncelik verir, patlar). Gövdenin ortası mıknatısı geçince itilmez: son karodaki plakaya yanlış renk de basar, mıknatısı plakanın bir karo ötesine uzat.
  - Bayrağın kutusu 2 karo yüksektir ve üstünden atlanabilir; atlanmaması gereken bayrağı 2 karoluk geçide koy. Mıknatıslı köprünün son kapısı köprü ucuna dek uzansın, altında taş ayak olsun (Houston).
  - `ô` **kum saati:** dünya **3 sn** durur (platform, ritim, sarkaç, ok, düşman, gelgit, çatlak taş; yankı ve hafıza saati de); 9 sn sonra yeniden dolar. 3 sn ≈ 18 karo koşu. Kullanım: hareketli platformu doğru yerde dondurup basamak yapmak, çatlak taşlarda koşmak, kapanan nefes bacasını açık tutmak.
    Havada alınır, düşünmeden alınmasın (yolun 1-2 karo üstünde ya da yanında dursun). Çevresinde dönünce yeniden dolmasını beklemek güvenli olsun.
  - Üstünde karar beklenen sekme taşının (hafıza, saat) hizasından ok geçmez; ok bir sonraki sıçrayışı sınar (Nazca, elle oynandı). Bayrağın önündeki son diken bütün parçayı yineletir: yerine altı güvenli kuyu koy.
  - `ê` `Ê` **hafıza taşı:** ikisi aynı görünür; 6 sn'de bir ilk **1,3 sn** yalnız `ê` parlar. `Ê` taşımaz; içinden geçilince kırık görünür (ölünce de hatırlanır), basılan `ê` yanık kalır. Bütün diziyi gösteren güvenli bir bekleme yeri şart (ekrana sığsın: en çok 20 sütun). Nazca'dan: masaüstünde kadraj ~23x14 karo, yolcunun önünde 13-14 sütun (dik telefonda 9-10); daha uzun dizinin sonu ortadaki gerçek taştan okunmalı, dizi bakış yerinin en çok 5 satır altında olsun. Bilinen iki sağlam nokta arası en az 9 karo; yukarı dash 4 satır, uçurtmadan bırakış 11 karo atlatır. Taşları söküp yeniden çözdür: hâlâ geçiliyorsa kestirme vardır.
    Dizide 3-6 seçim; `ê`'ler arası normal zıplayış ölçüsünde (≤3 boşluk). `Ê`'nin altı güvenli bir çukursa öğretir, dikense sınar: ilkinde güvenli çukur.
  - **Çözücü:** boy, yön, kutup ve yankı kaydı durumun parçasıdır; parçada bir yankı çifti, bir kum saati, en çok iki tür hâl kapısı; aynı 20 sütunda yankı + ritim + platform üçü birden olmasın. Çözücü sahteyi bilir, oyuncu bilmez: hafıza dizisinin adilliğini sen denetle.
    `challenge.ts`: `à Á ê Ê ì Ì ô Ó` zamanlama, `á ò ó í Í` engel sayılır.
- Yeni lejant: `i` ıslak taş (kaygan), `p` itilen sandık (çözücü sandık konumunu da durum sayar: az ve yerel kullan).
  Sandığı yalnız ona doğru yürüyüp o yöne basan iter (`pushIx`): buzda kayarak, rüzgârla, bantla değen ya da yaslanıp duran
  itmez. Bayrak alınınca sandıkların o anki yeri saklanır (`Crate.rx/ry`, anlık görüntüde de): ölünce ve suya düşünce oraya
  döner, geride başka bir yerde belirmez (11 Aralık 2026, kullanıcı: Amasya Usta Parkuru'nda sandık kendiliğinden itiliyor,
  başka yerden doğuyordu).
  Plaka ve renkli bloklar şehre göre başka görünebilir (`render.ts` SWITCH_SKIN: Bursa gölge, Van gece/gündüz); kural değişmez.
- Sandıklı bölümde gizli hedef (pul, nazar) ileri yolun üstünde dursun: geride kalan hedef çözücünün bütçesini yakar. Şehir başına en çok iki
  sandık, her biri birkaç karoluk kapalı alanda; plakaya yalnız oyuncu basar, sandık basmaz.
- Dost hayvan ile düşman aynı tür olmasın (kedi dostsa düşman kedi olmaz). Düşmanlar kırmızı hatla parlar.
  Şehre özgü düşman: Ordu saksağanı (`j`), dalda tüner, altından geçene uyarıp dalar.
- Baş payı: yürünen her aralık en az 2 karo yüksek olur (gövde 26 px çizilir). Diken tarlasının üstündeki basamak da
  sayılır: tarlayı bir karo göm. `node scripts/run.mjs scripts/audit-clearance.ts` ve `tests/sim.test.ts` "alçak koridorlar" bekler.
  Çatlak taş (`X`) zincirli dikenli hendek 2 karo derin kurulur: çatlak taş, altında boş satır, en dipte diken (diken hemen
  çatlak taşın altındaysa `audit-clearance` onu alçak koridor sayar; Chicago, 16 Aralık 2026).
- Düğme durumu bayrakla birlikte saklanır, ölünce o hale dönülür; meydan kapısından geçince sıfırlanır. Bulmacayı buna göre kur.
- Çözücü "aşağı" tuşuna basmaz: tek yönlü platformdan aşağı inişe dayanan yol doğrulanamaz, çatlak taş (X) kullan.
- Tünel ağzı (`%`) ve yürünen her geçit en az **2 karo** yüksek olur: gövde 26 px çizilir, 1 karoluk aralığa yürüyerek girmek
  duvarın içinden geçmek gibi görünür (`tests/sim.test.ts` "tünel ağızları" bekler). Kaya 2 karoysa tavanı bir kademe yükselt.
- Gizli köşe görünmez olmaz: hatıra, pul, nazar ve anahtar ya açıkta ya da görünür bir girişin ardındadır (tünel ağzı `%`
  karanlık aralık olarak çizilir; çatlak taş `X`; plakayla açılan kapı). Tabela ve şehir insanı girişi doğru tarif eder
  ("üstüne atla" deniyorsa üstüne atlayan alır). Her şeyi zayıf oyuncu alabilmeli ve aldığı yerden çıkışa varabilmeli
  (kapan yok): `node scripts/run.mjs scripts/verify-items.ts <id>`.
- Toplanan şeyler çizilen gövdeye değince alınır (`sim.ts` reach: 26 px boy); fizik ve tehlikeler 14 px kutuyla kalır.
  Omuz hizası yürüyerek alınır, bir kademe (2 karo) ve yukarısı zıplayarak. Gökyüzünde dayanaksız şey olmaz: her şey
  bir zeminin, tahtanın, hareketli platform yolunun, yayın, sandığın ya da duvarın zıplama menzilinde (3 karo yan,
  4 karo yukarı): `node scripts/run.mjs scripts/audit-reach.ts <id>`.
- Art arda iki raylı platform (`M`) arasında atlanacaksa gidip gelme aralıkları **eşit**, başlangıçları **ters fazda** olsun
  (alttaki en solda, üstteki en sağda): buluşma her turda düzenli gelir. Aralıklar farklıysa platformlar zamanla kayar,
  oyuncu 30 saniye bekler (test bekler: en çok 9 sn).
- **Aynı satırda araları açık iki ok tuzağı olmaz** (18 Aralık 2026, kullanıcı; `tests/sim.test.ts` "ok tuzakları aynı hizada karşılıklı durmaz"): bacanın iki duvarına karşılıklı silah koyma, biri iki satır kayık dursun.
- **Kuyunun dibindeki okçu bekler** (`ARROW_TRAP`, 30 Aralık 2026): hattının ilk 7 karosuna 5-18 karo yukarıdan inecek yolcu varken atmaz, inene 0,9 sn tanır. Derin inişin dibine yine de önce düz zemin koy.
- Ok, katı bir karoya çarpana dek, en çok 28 karo (`ARROW_TRAP.run`) uçar: ok tuzağının hattında bayrak, tabela, şehir insanı ya da başlangıç olmasın
  (test bekler); gerekiyorsa araya oku durduran bir taş koy.
- `audit-difficulty` zayıf oyuncu takılırsa çıkış kodu 1 verir; Malatya'da bu yüzden bir diken tarlası gözden kaçmıştı.
- Boss ve düşmanlar çözücüde yoktur (zamanlama engeli); boss’un yenilebilirliğini `tests/boss.test.ts` kanıtlar.
- Çözücü (`verify-levels`) yavaşsa önce haritayı sadeleştir: dönen platformlar ve tokmaklar durum sayısını katlar.
- Bayraklar arası **en az 12 karo** (yan yana bayrak yok; bütün defterlerde, `tests/sim.test.ts` ve `design-lint` `bayrak-yakin`; meydan kapısının
  iki yanındaki çift sayılmaz). Fazlasını seyreltmek için `npx tsx scripts/thin-flags.ts <id> [--yaz]` (her silişi haritayı yeniden kurarak doğrular).
- Her yaştan oyuncu düşün: bayraklar arası **en çok 75 karo** (test bekler), boşluklar 3 karoyu geçmesin; "dash + dash halkası + dash"
  zinciri isteğe bağlı kestirme olsun, zorunlu yol olmasın. Değişiklikten sonra `node scripts/run.mjs scripts/audit-difficulty.ts <id>`:
  zayıf oyuncu (zıplama ~%10 alçak, koşu %8 yavaş) geçebilmeli.

## Zorlu bölüm ve baca sekmesi (15 Aralık 2026, kullanıcı; kalıcı)

- **Yeni her bölüm zorludur.** Çok Zor etiketli (sayılar aşağıda "Çok zor kademe"); her parça bir zamanlama fikrini önce güvenli yerde öğretir, sonra sınar:
  üst üste tam zamanında zıplama, bacada duvardan duvara sekme, hareketli platformda doğru an, okların ritmi, çatlak taştan
  kopmadan geçmek. `game/challenge.ts` sayar (`ZORLU_MIN`, eski zorlu şehirler): en az 4 baca (en az 4 karo yüksek, içi 1-3
  karo geniş, iki yanı `#`), 24 zamanlama karosu (`M N X > < [ ] _ - / , ç ş ı ğ ü \` Y H J { }`), bunların en az 5 farklı türü, ve
  başlangıçtan 24 sütun sonra meydan kapısına dek en çok 30 sütun engelsiz düz yol (`calm`: sütunda zamanlama karosu, diken, su,
  halka, yay, düşman, halat, bant, kapı yoksa ve altında zemin varsa düz sayılır). `city-check` düz yolun başladığı sütunu yazar.
  Ölçüt yalnız alt sınırdır: tek diken serpiştirmek yetmez, her engel oynanışa bir şey katsın. `new-city.ts` yeni şehri `ZORLU`'ya ekler; `city-check` ve `tests/sim.test.ts` denetler.
  Zorluk adil kalır: kıl payı ya da kör atlayış yok, zayıf oyuncu botu geçer.
- **Baca ağzı açık kalır (22 Aralık 2026, kullanıcı: "yukarı çıkılıyor ama engel var, böyle şeyler olmasın").** Tırmanılan bacanın ağzına
  tahta (`=`) konmaz: alttan geçilse de yol kapalı görünür. `design-lint` `baca-kapak` hata verir.
- **Duvar payı ve dash'i kesen zıplama** (24 Aralık 2026): duvardan ayrıldıktan sonra 0,1 sn ve en çok 5 px içinde basılan zıplama yine duvardan sekilir (`PHYS.wallCoyote`,
  `backToWall`); yerde dash sürerken basılan zıplama dash'i keser ve hemen zıplatır (`cutDash`). İkisi de basışı affeder, menzili ve yüksekliği uzatmaz: haritayı bu paylara güvenerek
  daha geniş kurma. Sinir Bozucu'da (`noMercy`) duvar payı yoktur.
- **Baca sekmesi** (`CHIMNEY` sim.ts): iki duvar arası en çok 4 karo; havada zıplama basılınca (18 Aralık 2026'dan beri aralığın her yerinde: eskiden yalnız yakın duvar 18 px içindeyse, 4 karo baca ortasında basış yutuluyordu) yakın duvarın ters yanına
  duvara değmeden sekilir; bacada duvara değerken de hep karşıya sekilir, aynı duvara tırmanma sekmesi yalnız ağızda var (2 Ocak 2027: duvarın üstü ayaktan en çok `CHIMNEY.lip` yukarıda ve yön o duvara basılıyken; eskiden son sekme gidilmek istenen kenardan uzaklaştırıp geri düşürüyordu) (başka yerde yön tuşu yok, `PHYS.wallJumpVX`, yukarı `CHIMNEY.vy`); 21 Aralık 2026'dan beri duvara değerek sekilse de yukarı hız `CHIMNEY.vy` (eskiden duvara değince `PHYS.wallJumpVY`, sekmeler 2,4/2,5 karo değişiyordu: her sekiş aynı yükseltir, `tests/mechanics*.test.ts` "bacada her sekiş aynı yükseltir"; çizimde duvara yapışma pozu ancak sekmeden 0,4 sn sonra, `render.ts` `CHIMNEY_CLING`), sekmeler arası `PHYS.wallLock`. Bastıkça ~2,5 karo
  çıkılır; seyrek basan (0,35 sn) yavaş çıkar. Zamanlama karşı duvara yaklaşırken basmaktır (tampon 0,16 sn tutar). Çizim her sekmede
  parkur hamlesini oynatır (`Player.hop` sayacı → render `hopN`, `heroMoves.ts` `bacaAt`: gidişe yatış, yarı toplanma, ayaklar karşı
  duvara). Tek duvarın dibinde havada zıplama hakkı vermez.
- Baca tasarımı: 3 karo geniş en okunur; içine ok hattı (bayraksız), diken saçağı, `X` çıkış, `N` ya da bambu yayı koy. Bacanın dibi
  güvenli zemin olsun (düşen baştan başlar, ölmez); tepede çıkış sahanlığı görünür olsun.
- Dikey platformlar (`N`) da eşit aralık + ters faz ister: Chicago'nun Buckingham Çeşmesi'nde farklı aralıklı, aynı fazlı iki
  sütun ve sulu havuz çözücüyü 8,5 dk'ya çıkardı; eşit aralık, ters faz, kuru havuz ve ileri yolda nazar cebiyle 27 sn.
- Boss'u ajandan sonra ölç: Hong Kong'un `rain`'i üçüncü hamlede insan paylı botu 224 sn'ye çıkardı; `sweep` ile 60 sn.
  Kardeş şehirlerin `BOSS_TIME`'ının iki katını aşan boss'un hamlesini ya da hızını değiştir.

## Çok zor kademe ve kaçarak geçilemez (17 Aralık 2026, kullanıcı; kalıcı)

- **Yeni her bölüm Çok Zor'dur.** `COK_ZOR_MIN` (`game/challenge.ts`): >= 6 baca, >= 40 zamanlama karosu, >= 7 farklı zamanlama türü,
  başlangıç payından sonra en çok 16 sütun engelsiz düz yol; `city-check` ve `tests/sim.test.ts` denetler. Zorluk etiketi "Çok Zor",
  boss kademesi 3. Zayıf oyuncu botu yine geçer: zorluk saatten, ritimden ve mantıktan gelir, piksel avcılığından gelmez.
- **Kaçarak geçilemez.** Her parça tepeye dek kapalı bir engelle biter; açan şey bulmacadır (anahtar+kapı, ritim/renk bloğu, saatli köprü,
  evren kapısı, araç seferi, bambu atışı, uçurtma, yangın merdiveni). Parçanın çıkışına dash'li zıplayışla (düz zeminde ~8 karo), duvar
  sekmesiyle ya da baca sekmesiyle ulaşılıyorsa kapı yanlış kurulmuş demektir: kapıyı bulmaca olmadan açılmayacak biçimde yeniden kur
  (boşluğu en az 9 karo yap, duvarı göğe uzat, açıyı kapat). Küçük kestirmeler yalnız ödül yoludur (pul, nazar).
- **Mantık bulmacası.** Her şehirde en az bir bulmaca "doğru sırayı/nedeni bul" ister (hangi köprü ne zaman, hangi evrede hangi taş,
  hangi düğme önce) ve en az üç farklı taşıyan/fırlatan mekanik güvenli yerde öğretilip sonra sınanır.
- **Mekanikler birlikte çalışır (18 Aralık 2026, kullanıcı).** Parçanın sınavı en az iki mekaniğin birbirine bağlı çalışmasından doğar
  (aracın seferi ile ritim bloğunun fazı aynı anı ister; plakayla açılan köprü ile kapanan ok hattı; bambu atışının iniş yeri dişlinin
  tepsisi; anahtarı alıp saatli köprü kapanmadan kapıya dönmek). Önce tek mekanik güvenli yerde öğretilir, sonra ikisi, sonda üçü
  birlikte sınanır. "Önce düşün" anının ipucu görünür (tabela, ışık, ses): kör deneme-yanılma yoktur; çözüm anlaşılınca temiz akar.
- **Şehir tekdüze olmaz (18 Aralık 2026, kullanıcı).** Her parça başka bir fikir, ritim ve mekân getirir (zemin yüksekliği, dikey/yatay
  akış, iç/dış mekân değişir); aynı kalıp iki parçada, aynı zamanlama dizilimi iki şehirde tekrarlanmaz. Kaplama parçadan parçaya
  değişir (`.claude/rules/drawing.md`).
- **Altın kısa kalır (18 Aralık 2026, kullanıcı).** Yeni şehirde yol parçalarının çözücü süresi ≤ 140 sn (kayda meydan yolu dahil toplam geçer), `BOSS_TIME` ≤ 45 sn. Aşan şehirde boş
  yürüyüşü ve uzun bekleme döngüsünü kısalt ya da boss'un canını/hızını ayarla; tek şehir için madalya çarpanı değişmez.
- **Binme, tutunma ve fırlatma okunur olmalı (17 Aralık 2026, kullanıcı).** Araç (`-` `/`): güverteyi `VEHICLE.assist` (10 px) içinde
  ıskalayan düşen oyuncu güverteye alınır; aracın üstündeyken zıplayan aracın hızının `VEHICLE.carry` (0,6) katını yanına alır; çizim
  durakta yaklaşana "buraya in" oku ve gidiş yönünde akan oklar gösterir, kalkış sayacı güvertede dolan ışık çizgisidir
  (`render.ts` `drawBoardCue`). Uçurtma (`ü`): tutunma alanı `KITE.reachX/reachUp/reachDown` (13/16/14 px; eskiden 7/8/9), alan nabız atan
  halka olarak çizilir, içine girince parlar, yaklaşırken yukarı oklar belirir (`drawKiteCue`). Bambu yayı (`ı ğ`): üstündeyken iki
  nokta yayı çizilir, parlak olan "şimdi zıplarsan", soluk olan "dolunca kendiliğinden" yolu, iniş yerinde halka; yol gerçek atıştan
  hesaplanır (`game/launchPath.ts`), tavan dikenine değecekse kırmızı çarpıyla biter; boş
  bambuda yakındayken tam-dolu yay soluk görünür. Yeni binilen/fırlatan mekanik de aynı üç ipucunu verir (alan, yön, iniş).
- **Çözücü ve Çok Zor tasarımın öğrendikleri (17 Aralık 2026: Reykjavik, New Orleans, Singapur).** Harita başına tek `K`/`D` ve tek düğme
  durumu vardır: iki anahtarlı harita çözülmez; anahtarı yolun üstüne, kapıya yakın ve araç/köprü zincirinden SONRA koy (anahtarı araçta
  taşıtmak çözücüyü dakikalara uzatır). Anahtarı, atlanıp geri çıkılamayan bir tepeye koyma: Edinburgh'da anahtarsız inen oyuncu alttaki
  bayrakta kilitli kapının önünde kalıyordu (24 Aralık 2026; yeri iniş bayrağının yanı). Plaka ya da evren kapısıyla açılan duvarın ardına bayrak koyma (oyuncu plakaya iki kez basıp o bayrakta
  yanlış düğme durumuyla doğar; `verify-respawn` yakalar); evren kapısıyla girilen cepten geri çıkış (merdiven) şart. Bacanın duvarına ok karosu
  koyma (`challengeOf` baca sayısını bozar): oklar bacanın üst satırlarında olsun. Meydan yolu genişliği ARRIVAL dahil en çok 78 karo.
  Boss ilk hızda tam görüşlü botu 3'ten fazla düşürürse hızı ya da hamle listesini yumuşat (Merlion 1.0 → 0.9). İzlanda gibi kıta
  haritası kutusunun dışındaki şehirde defter haritasına kartografik ek çizilir (`euMap.ts` IS). Yeni defter ülkesine `COUNTRY_FLAG` bayrağı ekle.
