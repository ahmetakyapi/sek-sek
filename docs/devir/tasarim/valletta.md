# Valletta · bölüm tasarımı

Harita dosyaları: `docs/devir/tasarim/valletta/k1.txt … k7.txt` (aşağıdaki taslakların aynısı; 24 satır, kopyalanıp kullanılır).

## Kanıtın sınırı (önce oku)

- **Oynatma:** altı parçanın çekirdeği gerçek fizikte, betikle baştan sona oynatıldı; tam ve zayıf oyuncu, basış gecikmesi 0,05 ve 0,25 sn. Hepsi çıkışa vardı. Ok, düşman ve boss kapalıydı.
- **Meydan:** doğru dizi 0,02-0,3 sn gecikmeyle çıkışa vardı, 0,4'te kaçtı. Zayıf oyuncuyla denenmedi.
- **Kestirme taraması:** eş mekanik ya da top silinip yüzlerce zıplayış + dash denendi. Tarama kanıta yakındır ama kanıt değildir.
- **Çözücü kanıtı YOK.** Makine çok yüklüydü (4 çekirdekte yük 35-50). Son koşuda 5. ve 3. çekirdek 17'şer saniyede bitmedi, öncekiler de süreye takıldı. `--sil` da bu yüzden hiç tamamlanmadı. Kurucunun ilk işi `--parca <n>` olsun.
- Sekiz denemenin hepsi harcandı. Denenmeyen her şey aşağıda "denenmedi" diye yazılı.

## 1. His ve tempo

**His:** Dürbünle nişan alır gibi bekler, tek basışla şehrin üstünden uçar, sonra her uçuşu bir öncekinden daha akıllıca kurarsın.

| | Yer | Tempo | Oyuncunun sorusu | Eş |
|---|---|---|---|---|
| 1 | Upper Barrakka | öğren | Namlu nereye bakınca basmalıyım? | asansör `N` |
| 2 | St. Elmo | düşün | Üç uçtan hangisi önce? | plaka ve renkli taş `_ [ ]`, ok `<` |
| 3 | Strait Street | düşün, sonra ak | Nerede beklemeliyim: topta mı, plakada mı? | yankı `á Á` |
| 4 | Büyük Liman | ak | O alttan geçiyor, ben üstten: nerede buluşuruz? | luzzu `-` |
| 5 | St. John's | nefes, sonra ak | Topun içine ne taşıyabilirim? | kanat `9` |
| 6 | Su kemeri | sına (ters cevap) | Uçmak mı hızlı, yürümek mi? | sütun `þ` + yankı `á Á` |
| M | Selam Bataryası | birleştir | Son vuruş doğru olacaksa ilki hangisi? | topun kendisi |

Ritim bloğu `{ }` hiç yok. Üçüncü parçada öğrenilen "plaka → top → kapı" alışkanlığı altıncıda tuzaktır: şehrin ana sürprizi budur.

**Topun üç kuralı (her parça bunlara dayanır).**
- Bütün namlular ortak saatle döner. `Č` yarım saniyede 45° (tam tur 4 sn: ↑ ↗ → ↘ ↓ ↙ ← ↖), `č` -60, -30, 0, 30, 60, 30, 0, -30.
- 4 saniye bekleyen, girdiği andaki yöne kendiliğinden fırlar.
- Uçarken başka topun içinden geçen onda durur; o topun namlusu da aynı saattedir.

## 2 ve 3. Parçalar ve taslaklar

Taslaklarda `P` ve `E` yalnız denemenin başı ve sonudur. Satır numarası soldadır. Parçaların birbirine bağlanışı en sonda.

### 1. Upper Barrakka · "Namlu nereye bakınca?"

- **İlk ipucu:** hendeğin başında kendi kendine sağa sola bakan bir top; karşı teras zıplayışla ulaşılamayacak kadar uzak (13 karo).
- **Birbirine muhtaç:** top asansöre çıkarır, asansör sahanlığa. Dik atışın tepesi sahanlığa yetişmez; asansöre de yerden ulaşılmaz (dibi zeminden 10 karo yukarıda).
- **Yanlış deneme:** 30° kısa kalır, kuru hendeğe düşürür; soldaki tahtalarla 5 saniyede bahçeye dönülür. Dik atış asansörü kaçırırsa aynı topa geri düşülür: ceza bir turdur.
- **Çözüm:** (1) `č`ye zıpla, namlu en yatık hâline (60°) gelince bas, terasa in. (2) Basamaktan avluya in, ikinci topa gir. (3) Asansör alçaktayken namlu dikse bas, üstüne düş. (4) Tepede sağa yürü.
- **Akan hat:** 60° atış → basamaklardan koşu → topa zıplayış → dik atış → asansörle liman manzarasına çıkış. Oynatmada 13,6 sn.
- **Toplanan:** hatıra yok. Gizli **pul `$` hendeğin dibinde**: kısa düşen ona yaklaşır, yani ilk yanlış ödül getirir. Uzun atıp geçen, geri dönmek isterse görür.

```
   0         1         2         3         4         5
   012345678901234567890123456789012345678901234567890123456789
 0                                                       ######
 1                                                       ######
 2                                        :           E  ######
 3                                           ##################
 4                                           ##################
 5                                                  ;##########
 6                                                  ;##########
 7                                                  ;##########
 8                                                  ;##########
 9                                                  ;##########
10       č                                          ;##########
11  P                                               ;##########
12 ########             #######           NNN       ;##########
13 ########             #######           :         ;##########
14 ########==                ####                   ;##########
15 ########                  ####                   ;##########
16 ########  ==              ######                 ;##########
17 ########                  ######                 ;##########
18 ########==                ########               ;##########
19 ########        $         ########      č        ;##########
20 ##################################               ;##########
21 ##################################               ;##########
22 ############################################################
23 ############################################################
```

*Denendi:* tam ve zayıf geçti (13,6-13,7 sn). Asansör silinince 594 denemede sahanlığa çıkan 0; en yüksek ayak satır 4,5, gereken 3,0. `$`in alınışı denenmedi. Sütun 49'daki ıslak duvar şart: kuru olursa duvara tırmanıp asansöre atlanır.

### 2. St. Elmo Kalesi · "Hangi uç önce?"

- **İlk ipucu:** yıldız avlunun ortasında tek top. Üç uç görünür: sol uçta plaka, sağ uçta hatıra, tepede kapaklı baca. Sağ ucun ağzında öbür renkten çerçeve durur.
- **Birbirine muhtaç:** iki ucun duvarı ıslaktır, uçlara yalnız top çıkarır. Kapak kapalıyken dik atış geri düşer.
- **Tuhaflık:** plaka tepedeki kapağı açarken hatıranın ağzını kapatır. Sıra: **hatıra, plaka, çıkış**. Önce plakaya basan yeniden basıp düzeltebilir.
- **Ok:** sağ duvardaki `<` topun içinden geçer. Oku say, geçtikten sonra gir, namlu istediğin uca bakınca çık. Topa erken girip beklemek kötüdür.
- **Yanlış deneme:** öbür beş yön avlu zeminine bırakır, düşülecek çukur yok. Ok can alır, bayrak kapının önündedir.
- **Çözüm:** ↗ hatıra → avluya in → ↖ plaka → avluya in → ↑ kapaktan dama.
- **Akan hat:** üç giriş, üç atış; dönüşler avluda birer saniye. Usta yolu: plakadan sonra sol uçtan bacaya zıpla + yukarı dash (kasıtlı, denenmedi).
- **Hatıra 1:** sağ uçta.

```
   0         1         2         3
   0123456789012345678901234567890123
 0 ####
 1 ####
 2 ####
 3 ####
 4 ####
 5 ####
 6 ####                        E
 7 ############   ###################
 8 ############   ###################
 9 ############   ###################
10 ############[[[###################
11 ####               ]   ###########
12 ####               ]   ###########
13 ####_              ] C ###########
14 ########;         ;###############
15 ########;         ;###############
16 ########;         ;###############
17 ########;    Č    ;<##############
18 ########;         ;###############
19                   ;###############
20  P                ;###############
21 ##################################
22 ##################################
23 ##################################
```

*Denendi:* tam ve zayıf geçti, hatıra alındı (15,0-15,4 sn). Topsuz sol uca çıkan 0/714 (bu tarama kapı geçidi ve sağ ıslak duvar eklenmeden önceydi, sol uç aynı). **Ok açıkken denenmedi.**

### 3. Strait Street · "Nerede beklemeliyim?"

- **İlk ipucu:** iki dam arasında daracık sokak; dibinde yankı plakası, ağzında top, karşı kulede yüksek ve kapalı bir kapı.
- **Birbirine muhtaç:** kapı ancak plakadan 2,4 sn sonra açılır; o yüksekliğe de yalnız ↗ atış çıkar (kule duvarı ıslak).
- **Yanlış deneme:** plakaya basıp topa koşan, namlu yanlış yöne baktığı için içeride bekler ve kapı kapanır. Kapalı kapıya çarpan dama düşer, sokağa geri iner; ceza 3-4 sn.
- **"Hah" anı:** beklemeyi toptan plakaya taşı. Plakada durdukça kapının açık kalacağı süre uzar; namluyu aşağıdan izle, **sola bakınca** ayrıl.
- **Çözüm:** plakada dur → namlu ← olunca duvardan duvara sekerek çık (0,7 sn) → topa gir → ↗ olunca bas → açık kapıdan geç.
- **Akan hat:** sekme, top, kapı: ayrılıştan kapıya yaklaşık 2 saniye, durak yok.
- **Baca:** sokağın kendisidir. **Hatıra yok (bilerek):** hat bölünmesin; buraya konuşan kişi yakışır.

```
   0         1         2
   0123456789012345678901234567
 0                ##
 1                ##
 2                ##
 3                ##
 4                ÁÁ
 5                ÁÁ
 6                ÁÁ
 7                ÁÁ        E
 8               ;#############
 9               ;#############
10               ;#############
11               ;#############
12               ;#############
13               ;#############
14       Č       ;#############
15  P            ;#############
16 #####   ####################
17 #####   ####################
18 #####   ####################
19 #####   ####################
20 #####   ####################
21 ##### á ####################
22 ############################
23 ############################
```

*Denendi:* tam ve zayıf geçti (6,5-6,8 sn). Ayrılış anı 4 saniyelik turun 20 diliminden 8'inde tutuyor (yavaş basana 5). Yaya olarak kapıya varan yok. Çözücü 17 sn'de bitmedi.

### 4. Büyük Liman · "Nerede buluşuruz?"

- **İlk ipucu:** gözlü kayık iskelede; önünde alçak taş, ardında kayığın altından geçebildiği ama yolcunun geçemediği yüksek dalgakıran, onun önünde bir top.
- **Birbirine muhtaç:** dalgakıranı yalnız top aşırır, dışarıdaki dalgalı denizi yalnız kayık geçirir.
- **Öğretim aynı parçada:** önce alçak taşta zıpla, kayık altından geçsin, üstüne in (sakin su, güvenli). Sonra aynı fikir topla ve yüksekte.
- **Yanlış deneme:** kayıktan düşen sakin suda yüzüp iskeleye döner, kayık 2,5 sn sonra eve gelir. Dalgakıranın üstüne inen ölmez: kayık altından çıkınca üstüne düşer. Dalgakıranın dışındaki `~` öldürür; bayrak iskelededir.
- **Çözüm:** taş rıhtımda dur, baştaki topun namlusunu say → çürük tahtalardan (`X`) koş, kayığa bin → alçak taşı zıpla → topa zıpla → 30°'de bas → aynı kayığa in.
- **Neden sayılır:** her an binilmez; namlu, top hizasına geldiğin anda 30°'ye yaklaşmalı. Çürük tahta beklemeyi taş rıhtıma iter.
- **Akan hat:** binişten karşı kıyıya 8 saniye, üç zıplayış ve bir atış.
- **Hatıra 2:** dalgakıranın tepesinde. Topta oyalanmadan 30° atan tepeye inip alır, kayık çıkınca devam eder. Açgözlü ama güvenli seçim.

```
   0         1         2         3         4
   01234567890123456789012345678901234567890123
 0
 1
 2
 3
 4
 5
 6
 7
 8
 9
10
11                       C
12                      ;##
13                      ;##
14 č                    ;##
15                      ;##
16                   č  ;##
17             ##       ;##
18  P          ##       ;##                 E
19 ###XXX---WWWWWWWWWWWWWWW~~~~~~~~~~~~########
20 ###WWWWWWWWWWWWWWWWWWWWW~~~~~~~~~~~~########
21 ###WWWWWWWWWWWWWWWWWWWWW~~~~~~~~~~~~########
22 ###WWWWWWWWWWWWWWWWWWWWW~~~~~~~~~~~~########
23 ############################################
```

*Denendi:* binme anı 4 sn'lik turda 8/20 (tam) ve 8/20 (zayıf), 10-11 sn. Topsuz dalgakırana çıkılmaz (en yüksek ayak 13,5, gereken 12,0). Dalgakıranın tepesinden kayıksız karşı kıyıya varan 0/840 (en uzak 34,3, gereken 35,6). Deniz bu yüzden 12 karo; eski 10 karoluk hâlde hesap kestirme veriyordu, **daraltma**. Tepedeki hatıranın alınışı denenmedi.

### 5. St. John's · "Topun içine ne taşıyabilirim?"

- **İlk ipucu:** kanat halkası, hiçbir boşluğun olmadığı yerde, topun hemen **önünde** asılı. "Burada kanat ne işe yarar?"
- **Birbirine muhtaç:** topsuz halka üç karo zıplatır, halkasız top nefe düşürür. Koro balkonuna ikisi birlikte yetişir.
- **Kural:** kanat yere değene dek durur, topun içinde de durur ve atış tuşu onu harcamaz.
- **Yanlış deneme:** yerden topa giren, balkonun önünde nefe iner. Yürüyüp başa döner; halka 2,5 sn'de dolar.
- **Çözüm:** halkadan geçerek topa zıpla (yere basma) → ↗ ikinci topa → namlu bir vuruş sonra zaten → : bas → uçuş biterken havada zıpla, sonra dash → balkon.
- **Akan hat:** zıpla, bas, bas, zıpla, dash: beş basış, yaklaşık 3 saniye.
- **Ön hazırlık:** "bir sonraki topun namlusu bir vuruş ileridedir" burada iki topla öğrenilir, meydanda dört topla sınanır.
- **Hatıra yok.** Balkonun ardındaki çan kulesi bacaya döner (aşağıda "bağlantı").

```
   0         1         2         3         4
   01234567890123456789012345678901234567890123
 0 ############################################
 1 ############################################
 2                  ###########################
 3                  ###########################
 4                  ###########################
 5                  ###########################
 6                  ###########################
 7
 8
 9
10
11              Č                           E
12                                 ############
13                                 ############
14                                       ######
15                                       ######
16      9                                ######
17        Č                              ######
18                                       ######
19  P                                    ######
20 ############################################
21 ############################################
22 ############################################
23 ############################################
```

*Denendi:* tam ve zayıf geçti (7,5-7,8 sn). Halkasız balkon hizasında en uzak 30,3, gereken 31,6. Alçak tavan (satır 0-6, sütun 17'den sonra) şart: ↗ atışla halkasız geçişi o keser. Çözücü 17 sn'de bitmedi.

### 6. Su kemeri ve dikilitaş · "Uçmak mı, yürümek mi?" (cevap göründüğünün tersi)

- **İlk ipucu:** köprü olacak dikilitaş **karşı** kıyıda dikili duruyor. Plaka bu yanda, yankı kapısı öbür yanda, kulenin damında top.
- **Refleks:** 3. parçadaki gibi plakaya bas, topla uç, kapıdan geç. Olmaz: topla yol en iyi hâlde 3,12 sn, kapı 2,4 sn'de kapanır.
- **"Hah" anı:** top kapıya değil, taşın **arkasına** götürür. Taşı geldiğin yöne, **sola** devir. Köprü kalıcıdır; geri yürü, plakaya bas, koşarak geç (yaklaşık 2 sn).
- **Birbirine muhtaç:** top olmadan karşıya geçilmez, taş devrilmeden kapıya yetişilmez, yankı olmasa köprü gerekmezdi. İki ince su perdesi yedi karoluk boşluğun dash'le atlanmasını keser.
- **Yanlış deneme:** boşluğa düşen ölmez; alttaki kuru sarnıçtan sola yürür, bacadan başa çıkar. Kapıda kalan bekleyemez, köprüden geri döner.
- **Çözüm:** baca → top → 60°'de bas → taşın sağına in → sola dash → köprüden plakaya → yaklaşık 1 sn bekle → sağa koş, kapıdan geç.
- **Akan hat:** son koşu: plakadan, iki su perdesinin içinden, açılan kapıya duraksız.
- **Bacalar:** kule (topa çıkar) ve dönüş bacası. İkisi de işin parçası.
- **Hatıra 3:** kuru sarnıçta. Düşen bulur; kapıdan önce bilerek inen de alıp bacadan çıkar.

```
   0         1         2         3
   0123456789012345678901234567890123456789
 0                    ;;  ;;     ##
 1                    ;;  ;;     ##
 2                    ;;  ;;     ##
 3                    ;;  ;;     ##
 4           #        ;;  ;;     ##
 5           #        ;;  ;;     ##
 6           #      č ;;  ;; þ   ##
 7           #   #####;;  ;; þ   ##
 8           #   #####;;  ;; þ   ##
 9           #   #####;;  ;; þ   ##
10           #   #####;;  ;; þ   ##
11           #        ;;  ;; þ   ÁÁ
12                    ;;  ;; þ   ÁÁ
13  P               á ;;  ;; þ   ÁÁ     E
14 ####   ############;;  ;; ##############
15 ####   ############;;  ;; ##############
16 ####   ############;;  ;;     ##########
17 ####   ############;;  ;;     ##########
18 ####   ############;;  ;;     ##########
19 ####   ############;;  ;;     ##########
20 ####               ;;  ;;     ##########
21 ####        C      ;;  ;;     ##########
22 ########################################
23 ########################################
```

*Denendi:* tam ve zayıf geçti (14,6-15,2 sn). Top ve taş yokken karşıya geçen 0/675 (en uzak 25,1, gereken 25,6). Su perdesinin **yeri önemli:** taşın tam dibinde (sütun 24-25) olunca zayıf oyuncu köprüye çıkamadı, tek perdeyle de 134 deneme karşıya geçti. Sarnıçtaki hatıranın alınışı denenmedi.

### Parçaların bağlanışı (haritayı kuran için)

Valletta "merdivenli sokaklar" şehridir: yükseklik farkları basamaklı sokaklarla verilir. Bu geçişler denenmedi.

| Geçiş | Yükseklik | Dikkat |
|---|---|---|
| 1 → 2 | satır 3'ten 20'ye iner | Taslağın sağındaki duvar yerine 2-3 karoluk basamaklar. Kalenin sol duvarı (sütun 0-3) **en üst satıra** dek; giriş yalnız dipteki iki karoluk kapı. Yoksa sahanlıktan kalenin damına yürünür. |
| 2 → 3 | satır 7'den 16'ya | Üç renkli ahşap balkon, her biri `XX`: çöken basamaklarla hızlı iniş. |
| 3 → 4 | satır 8'den 19'a | Limana inen merdiven, bayrak rıhtımda. |
| 4 → 5 | satır 19'dan 20'ye | Rıhtım surunun içinde 3 karo geniş, 6+ satır **baca**, sonra kilise kapısına iniş. |
| 5 → 6 | satır 12'den tavana, sonra 14'e | Balkonun sonunda 3 karo geniş **çan kulesi bacası**; ağzı açık, yanı en üst satıra dek duvar. |

**Ölçüt sayımı** (altı çekirdek yan yana, `challengeOf`): 4 baca, 40 zamanlama karosu, 10 tür. İstenen 6, 40, 7. İki geçiş bacası 6'yı, üç balkon 46'yı verir.
**Düz yol** bu hâliyle aşılıyor (47 sütun, istenen en çok 16). Yerler: 1. parçada avlu (düşman `e`, sütun 35 dolayı), 5. parçada nef (`e` sütun 21, 29 dolayı; balkonda kuş/arı `f` ya da `XX`), 6. parçanın başı (`f`, sütun 8). Sayaç `þ` ve `;` sütununu düz sayar, onlara güvenme.
**Bayraklar:** her parçanın başında, bacadan ve ok satırından uzakta (en az 12, en çok 75 sütun arayla).
**Süre:** oynatma toplamı yaklaşık 68 sn; geçiş ve meydanla 110 sn dolayı beklenir (tahmin, ölçülmedi). Sınır 140.

## 4. Meydan yolu: Selam Bataryası

Her öğle top atılan teras. Beş top, tek bulmaca: **sondan başa say.**

- **İlk ipucu:** çıkış sağ üstte. Refleks ilk topta ↗ beklemek; o yol kapalı avluda biter.
- **Kural:** her uçuş bir vuruş sürer, sonraki namlu 45° ileride olur. Son atış → olacaksa önceki ↗, ondan önceki ↑, ilki **↖**: çıkışın ters yönü.
- **Çözüm:** ↖ ↑ ↗ →, her vuruşta bir basış. Doğru başlayınca dört basış iki saniyede akar: şehrin en güzel anı.
- **Yanlış deneme:** hepsi güvenli zemine düşer, ilk topa yürünür. Kapalı avludan sola yürüyerek çıkılır.
- **Nazar boncuğu:** solda, yüksek çıkıntıda. Üçüncü topta herkes sağa bakar; orada kal, namlu ← olunca bas. Alınca aşağı atlanır, baştan başlanır.

```
   0         1         2         3         4
   012345678901234567890123456789012345678901234567
 0 ##
 1 ##
 2 ##
 3 ##                   Č
 4 ##                                           E
 5 ##                                ##############
 6 ##                   ###########################
 7 ## !             Č  ############################
 8 #######             ############################
 9 ##                                ##############
10 ##                                ##############
11 ##                                ##############
12 ##               Č         Č      ##############
13 ##                                ##############
14 ##                                ##############
15 ##                                ##############
16 ##                                ##############
17 ##                    Č           ##############
18 ##                                ##############
19 ##          P                     ##############
20 ################################################
21 ################################################
22 ################################################
23 ################################################
```

*Denendi:* ↖ ↑ ↗ → çıkışa vardı; ↑, ↗ ve → ile başlayan diziler varmadı. Beş topun sekiz yönü, dash'li ve dash'siz tarandı: çıkışa yalnız en üstteki top götürüyor, nazar çıkıntısına üçüncü toptan ← ile varılıyor.

**Kurarken:** `P` ve `E` yazılmaz. Çıkış yarı satır 5'te, arena zemini satır 20'de: sağa basamaklı iniş ekle (48 + yaklaşık 14 sütun; varışla birlikte 78'i geçme).

**Boss (hazır kayıt, `game/boss.ts`): Gözlü Kayık**, 4 can, `pull` + `squeeze`, öfkede `snare`, hız 0,95. Arena düzdür, sahanlık gelmez. Meydanda top konmasın: üç hamle de yerde konum ister, top onları boşa çıkarır. Dördüncü parçanın kayığı bu boss'un habercisidir; kişi sözü bunu bağlasın. Boss denenmedi.

## 5. Kaplama, süs, kişiler, tabelalar

Çizer altı parçayı bu sırayla zaten yazdı (`PART_LOOKS`, `PART_PROPS`, 5. parçada `giltnave`): **sıra değişmesin.**

| | Zemin | Süs | Sahne isteği |
|---|---|---|---|
| 1 | bal rengi kesme taş | saksı, korkuluk, sarmaşık | revak; ıslak duvar sızan sarnıç oluğu gibi |
| 2 | mazgallı sur taşı | sandık, fener | iki ıslak duvar simetrik, yıldız okunsun |
| 3 | mermer, ahşap balkon | fıçı, afiş | balkonlar boş alanı kapatmasın, namlu dipten görünsün |
| 4 | ıslak rıhtım taşı | baba, çuval | alçak taş ile dalgakıran farklı okunsun |
| 5 | kızıl mermer, pirinç | şamdan, sancak | en üst satır taş kalmalı (kapalı mekân ona bakar) |
| 6 | kuru kumtaşı | taş yığını, frenk inciri | köprü olunca taşın üstü yürünür görünsün |

Hatıra çizimi: iki pastizzi.

**Kişiler** (adlar oyunda arandı, geçmiyor):
1. **Karmnu**, bahçede pastizzi satar: "Bizim toplar öğlen selam verir. Hendeğe düşen de eli boş dönmez, dibine iyi bak."
2. **Wenzu**, kale bekçisi: "Bu kale yıldız biçiminde. Bir ucu açınca öbürü kapanır; ben önce sağdakine bakarım."
3. **Tereża**, Strait Street'te trompetçi: "Bu sokakta ses geç döner. Acele eden değil, doğru yerde bekleyen yetişir."
4. **Salvu**, limanda kayıkçı: "Luzzu'nun gözleri yolu görür derler. O dalgakıranın altını bilir, sen üstünü."
5. Meydan: **Ċensu**, batarya topçusu: "Herkes çıkışa bakar. Ben üçüncü topta sola bakarım, orada güzel bir şey var."

**Tabelalar:**
1. "Barrakka: Topa zıpla, namlu istediğin yere bakınca zıplama tuşuna bas!"
2. "St. Elmo: Üç uç, tek top. Ok geçince gir!"
3. "Strait Street: Plakada ne kadar durursan kapı sonra o kadar açık kalır. Nerede bekleyeceğini seç!"
4. "Büyük Liman: Önce namluyu say, sonra kayığa bin!"
5. "St. John's: Kanat yere değene dek seninle kalır!"
6. (6. parça) "Su kemeri: Dikilitaş dash ile devrilir. Hangi yana?" (tabela sayısı 5'ten 6'ya çıkar)
7. Meydan: "Selam Bataryası: Her uçuş bir vuruş. Son atıştan geriye doğru say!"

**İngilizce tabelalar:** 1 "Barrakka: Jump into the cannon and press jump when it points your way!" · 2 "St Elmo: Three points, one cannon. Get in after the arrow passes!" · 3 "Strait Street: The gate later stays open as long as you stood on the plate. Choose where to wait!" · 4 "Grand Harbour: Count the barrel first, then board!" · 5 "St John's: Wings stay with you until you touch the ground!" · 6 "Aqueduct: A dash topples the standing stone. Which way?" · 7 "Saluting Battery: One flight, one beat. Count back from the last shot!"

**Kullanılabilecek bilgiler:** 1565 kuşatmasında St. Elmo; kilisenin zeminindeki şövalye mezar taşları ve Caravaggio'nun Vaftizci Yahya tablosu; 17. yüzyıl başındaki Wignacourt su kemeri; piramitlerden eski tapınaklar. Dikilitaş bir tapınağı değil, "yol kıyısındaki eski taşı" anlatsın: su kemeri ile tapınaklar gerçekte yan yana değildir. Kaynak taraması yapılmadı, metin yazan doğrulasın.

## 6. Riskler

**Kestirme**
- 6. parçada pay 0,5 karo (25,1 / 25,6). Sütun 24-25'e perde koyma, boşluğu daraltma; değiştirirsen yeniden ölç.
- Meydanda ikinci topa yerden zıpla + yukarı dash hesapça 2-3 pikselle yetişmiyor; pay çok ince. Öneri: avlu tabanını bir satır indir (21). Denenmedi.
- Islak duvarlar (1, 2, 3, 4) süs değil, kilittir. Biri silinirse parça tırmanılarak atlanır.
- 2. parçada plakadan sonra çıkış bacasına sol uçtan atlanabilir; plaka yine top istediği için bırakıldı.

**Kapan**
- 2. parçada Co-op ortağı hatıra ucundayken plakaya basılırsa içeride kalır; ikinci basış açar.
- 6. parçada bayrak karşı kıyıya konmasın: taş doğuşta dikilirse yolcu yanlış yakada kalabilir. Taşın bayrakla saklanışına bakılmadı.
- 4. parçada kayıksız dalgakıranda kalan sola atlayıp sakin sudan döner.

**Çözücü**
- Topun evresi yalnız yakındayken durum sayılır: 4. parçada rıhtımdaki başvuru topu `č` (0,14) bu yüzden var, silme.
- En pahalı beklenen parça 4 (kayık + iki top + yüzme), sonra 6 (yankı + sütun + geri yürüyüş; çözücü sola giden yolu geç dener).
- 6. parça uzarsa dönüş bacasını plakaya yaklaştır, sarnıcı kısalt.
- `verify-enemies`: 2. parçanın oku topta bekleyeni vurur; bir parçada 3 ölüm sınırına ilk orada bak.

**Araç ve belge**
- `game/challenge.ts`: `þ` ne zamanlama ne engel listesinde; sekiz sütunda bir sütun olan düzlük 66 sütun "düz yol" sayıldı.
- `bolumler.md` yankı satırı: "1,2-2,2 sn (12-20 karo)" tutmuyor; koşu 6,25 karo/sn, 2,2 sn yaklaşık 14 karo.

**Yeni fikirler (kapsam dışı):** boş kayığa dokunup topla yetişmek; bütün namluları donduran kum saati; dik atışla açılır köprüyü aşmak.
