# On şehrin çizimi: teslim raporu (24 Aralık 2026)

San José ve Guanajuato'nun çizimi bitti. Ushuaia, Agra, Harbin ve Chiang Mai'ye başlanmadı. Dosyalar tip denetiminden geçiyor. Commit atmadım, 3100'deki sunucuya dokunmadım.

## Şehir şehir durum

**San José: bitti, oyunda bakıldı**
- Hazır olanlar: palet, katmanlar, boss, hatıra (chorreador, kahve süzgeci), dost (tukan), LOOK/LOOK2, PART_LOOKS (2. dizin `null`, gerisi harita tasarımcısının), PART_PROPS (7), sahneler (s, l, 8 t, 8 z), manzara, portre, küçük kart.
- Kapalı mekânlar: `operahouse` (tiyatro), `mercado` (çarşı), `cloudforest` (meydan).
- Harita dosyasına uyar; parça varsayımı yok.

**Guanajuato: bitti, ama haritası hâlâ boş iskelet**
- Hazır olanlar: palet, katmanlar, boss, mermi rengi, hatıra (çini kavanoz), dost (Xolo), LOOK/LOOK2, PART_LOOKS (6), PART_PROPS (6), sahneler (s, l, 7 t, 7 z), manzara, portre, küçük kart.
- Kapalı mekânlar: `calle`, `silvermine`, `morisco`.
- **Parça sırası varsayımdır.** `guanajuato.md` yoktu; sırayı tasarımcının taslağı `tasarim/guanajuato/cekirdek.mjs`'ten aldım: 1 Casa Diego Rivera (Pósitos), 2 Callejón del Beso, 3 Calle Subterránea, 4 La Valenciana, 5 Universidad, 6 Pípila füniküleri, meydan Teatro Juárez.
- Sıra değişirse şu listelerin elemanları aynı sıraya taşınmalı: `terrainDraw.ts` PART_LOOKS, `terrainProps.ts` PART_PROPS, `streetScenes.ts` `t`/`z`, `interiors.ts` ROOMS (`part: 2` calle, `part: 3` silvermine, ikisi de `roofed`; `square` morisco).
- `calle` ve `silvermine` yalnız pano föyünde görüldü; oyunda harita gelince bakılmalı.

**Ushuaia, Agra, Harbin, Chiang Mai: başlanmadı**
- Her kalemde TASLAK satırı duruyor ve başka şehrin çizimine düşüyorlar. Ushuaia'nın boss'u ve hatırası şimdi Guanajuato'nunki, katmanı Montreal'inki.
- Hazır olan yalnız: dost adları (`art.ts` CREATURE_NAMES), kalp yükseklikleri (`enemyDraw.ts` FRIEND_TOP) ve `SNOWY`'ye eklenen harbin. Hayvanların kendisi çizilmedi, paletlerde hâlâ `horse` yazıyor.

**İlk dört şehir:** önceki raporda teslim edildi. Valletta ile Karlovy Vary'nin parça sırası o gün varsayımdı. `tasarim/valletta.md` artık var; ben karşılaştırmadım.

## Değişen dosyalar
- `/home/user/sek-sek/game/`: `art.ts`, `bossDraw.ts`, `bossFx.ts`, `enemyDraw.ts`, `terrainDraw.ts`, `terrainProps.ts`, `streetScenes.ts`, `interiors.ts`, `hallerDraw.ts`, `music.ts`, `sceneFocus.json`
- `/home/user/sek-sek/scripts/art/vector-portraits.cjs`
- `/home/user/sek-sek/public/resimler/`: `{sanjose,guanajuato}.webp`, `kart/`, `boss/`, `hatira/`
- Eski şehirleri de etkileyen iki satır (`art.ts`): Oslo'da ve Harbin'de sıçrayan düşman artık tavşan (`SNOWY`). Guanajuato'da da tavşan, çünkü boss'u kurbağa.

## Komutlar (son düzenlemeden sonra)
- `npx tsc --noEmit --noUnusedLocals --noUnusedParameters`: `exit 0`. Önceki koşu kendi beş hatamı yakaladı, düzelttim.
- `npx vitest run` perf, puruz, cityLook, heroes: `Tests 3 failed | 56 passed (59)`. perf ve puruz geçti.
  - cityLook'un iki hatası yalnız ushuaia, agra, harbin ve chiangmai'yi sayıyor.
  - heroes ilk eksikte duruyor (`boss/ushuaia.webp`).
  - Bu dört şehir çizilmeden bu iki dosya yeşil olmaz.
- `audit-looks`: `176 cities, 15400 pairs`. En yakın çiftler listesinde San José ve Guanajuato yok.

## Açıp baktığım görüntüler
- `/tmp/claude-0/s/033278021990/scratchpad/cizim-sanjose/`: `katman.png`, `boss.png`, `dost.png`, `zemin.png`, `sahne.png`, `pano.png`, `oyun.png`, `yol.png` (8 nokta), `tel.png` (telefon), `boss-oyun.png`
- `/tmp/claude-0/s/033278021990/scratchpad/cizim-guanajuato/`: `katman.png`, `boss.png`, `dost.png`, `zemin.png`, `sahne.png`, `pano.png`, `portre.png`, `oyun.png`, `tel.png` (telefon)
- Düzeltip yeniden bakmadıklarım: kurbağa portresinin yeni kadrajı, La Paz'ın eğreltisi ve heliconia'sı (`t`, 4. dizin). `boss.png` (San José) çuval düzeltmesinden önceki şerit.

## San José'de zeminden taşan sahneler
Sütun, satır ve boşta kalan px (`tasma.cjs`, son harita):

| Harf | Parça (dizin) | Yer | Taşma |
|---|---|---|---|
| z | 1 | 130,19 | sağ 29 |
| z | 2 | 242,7 | sol 30 |
| z | 4 | 333,3 | sol 31 |
| z | 5 | 401,7 | sol 25 |
| z | meydan | 513,12 | sağ 13 |
| t | 5 | 354,13 | sol 1, sağ 4 (önemsiz) |

İlk dördü iki sütun, meydandaki bir sütun içeri alınırsa düzelir.

## Açık kalanlar
- Çizmediğim San José kalemi: kanca halkası şehre özel değil, ortak çizimle duruyor.
- Şehir kartları (`banners.cjs`) haritalar bitince üretilecek.
- Ölçülmedi: gerçek cihaz, `verify-perf`, `terrain.cjs --olc`.
- Guanajuato'nun hatıra adı `levels.ts`'te TASLAK. Önerim: "Çini Kavanoz / Majolica Jar".
- Dost adı önerileri (TR / EN):
  - Tukan / Toucan
  - Xolo Köpeği / Xolo Dog
  - Macellan Pengueni / Magellanic Penguin
  - Yeşil Papağan / Rose-Ringed Parakeet
  - Sibirya Kaplanı Yavrusu / Siberian Tiger Cub
  - Fil Yavrusu / Elephant Calf
- Sığın için boynuzu bırakıp adı değiştirdim, küçük siluet boynuzla tanınıyor: "Sığın / Moose". Aynı nedenle "Çengel Boynuzlu Dağ Keçisi / Chamois".

## Öğrendiğim çizim kuralları (hepsi bu turun denemelerinden)
- `bossDraw.ts`: `poly` ve `ell` gölgeyi renk yazısı olarak ister, `blob` ise `shade(...)` nesnesi. Karışırsa gölge sessizce kaybolur, yalnız `tsc` yakalar.
- `streetScenes.ts`: `wheel(c,x,r,col)` hep yerde durur; havadaki makarayı `orb` ile çiz. `arch`ın yüksekliği eksi olamaz. Kutu −84..+4: taç −82'yi geçerse tepesi düz kesilir.
- Yeni yardımcıya ad vermeden önce dosyada ara. `majolica` zaten vardı, çakışma ortak dosyayı kısa süre derlenmez yaptı.
- Kapalı mekân panosunda x=0/320'ye değen ışık halesi iki kenarda da çizilmeli, yoksa dikişte kesilir. Dikey sap ve tepede yaprak "yukarı ok" gibi okunuyor.
- Zemin taşını manzarada az bulunan renkten seç: çok renkli Guanajuato'da ada çayı yeşili taş yolu net ayırdı.
- Boss atarken kol dirseği ağzın altından geçmeli; şapka yorgunken göze inmemeli.
- Önizleme sırasında dosya kaydedilirse kare boş gelir ya da betik düşer: düzenlemeyi bitir, sonra çek.
- Sonraki çizer için görüntüleyiciler `docs/devir/arac/` altında (`bak`, `zemin`, `sahne2`, `pano`, `tasma`). Depoda değiller, kap kapanınca silinirler; kalacaksa `scripts/art/`a alınmalı.

Bu rapordaki bilgilerin hiçbiri hafızadan gelmedi. İşimi kendim onaylamıyorum, taze bir inceleme gerekir.

# Agra, Ushuaia, Harbin, Chiang Mai (çizer, 25 Aralık 2026)

Dört şehrin arka planı, parça kaplamaları ve süsleri, sokak sahneleri, boss'u, hatırası ve dostu kendi çizimiyle duruyor. `game/art.ts`, `terrainDraw.ts`, `bossDraw.ts`, `enemyDraw.ts` içinde TASLAK yorumu ve ödünç satır kalmadı.

| Şehir | Arka plan | Boss | Hatıra | Dost |
|---|---|---|---|---|
| Agra | uzakta Tac Mahal, kale, nehir bahçesi | Kakma Fil | Nilüfer Kakmalı Kutu | tavus |
| Ushuaia | karlı sivri dağlar, kırmızı beyaz fener, rüzgârda yatmış lenga | Kütük Kunduzu | Kunduz Oyması | penguen |
| Harbin | yeşil kubbe, ışıklı buz kuleleri, dönme dolap | Buz Fenerli Sazan | Minik Buz Feneri | kaplan yavrusu |
| Chiang Mai | dağda altın çedi, tuğla kapı, gök fenerleri | Dev Kâğıt Şemsiye | Khao Soi Kâsesi | fil yavrusu |

- İç mekân paneli yalnız Agra'da var (aynalı salon, kuyu evi, kapı). Öteki üç şehirde panel çizilmedi; Ushuaia müzesi açık avlu olarak duruyor.
- Manzara, kart, boss portresi ve hatıra görselleri `public/resimler/` altında üretildi, `game/sceneFocus.json` güncellendi.
- Dar çıkıntılardaki sahneler `fitted(ölçek, kayma, çizim)` ile küçültüldü. Son haritada en büyük taşma 1 px (`tasma.cjs`). Harita değişirse yeniden ölçülmeli.
- Harbin sahnelerinde ve fonunda gevşek buz bloğu itilen blokla karışıyordu: sahnedekiler kaldırıldı, fondakiler soldurulup maviden çekildi.

## Kontroller
- `tsc --noUnusedLocals --noUnusedParameters` temiz; `perf` 25 test, `groundLooks`, `terrainProps`, `cityLook`, `books`, `heroes`, `facing` 55 test geçti.
- `city-check` dördünde de FAIL. Kalan maddeler: `SOLVER_TIME`, `BOSS_TIME` ve şehir kartı (`banners.cjs`).
- Koşulmadı: `check.sh` (çözücü koşturuyor), `terrain.cjs --olc`, `verify-perf`, gerçek cihaz.

## Açık kalanlar
- Ushuaia'nın iki çizim isteği `harikaDraw.ts`'te, o dosyada başkasının commit'siz işi vardı, dokunulmadı: kaya altındaki yelken katlansın; havada duran horoz bir yere bağlansın.
- Telefonda Chiang Mai boss'u kalkanla havadayken açılıştaki üç adımlı ipucu şeridi yüzünü örtüyor (arayüz işi).

## Öğrenilen
- `LOOK[şehir].sheet` bütün parçalara miras kalır, parça onu kapatamaz: tek parçaya ait dokuyu `PART_LOOKS`'a yaz.
- `streetScenes.ts` `orb`, `box`, `poly` renkleri HEX ister; `rgb()` verilirse siyaha döner.
- Hatıra görseli üreticisi (`vector-portraits.cjs`) çizimi sabit ölçekte kırpıyordu; artık sığdırıp ortalıyor. Yalnız bu dört şehir yeniden üretildi. Eski görsellerin elliyi aşkınında kenara değen çizim var (San José, Oslo, Bern, Guanajuato dahil); bir bölümü bilerek kenara taşan resim olabilir, bakıp seçerek üretilmeli.
