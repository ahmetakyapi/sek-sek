# Chiang Mai · bölüm tasarımı

Harita dosyaları (aşağıdaki taslakların aynısı, 24 satır): `docs/devir/tasarim/chiangmai/{tha,gec,pin,bosa,bosb,mae,mae2,doi,fin}.txt`

## Kanıtın sınırı (önce oku)

- **Oynatma:** aşağıdaki dokuz çekirdeğin hepsi gerçek fizikte betikle oynatıldı, tam ve zayıf oyuncuyla sonuna vardı.
- **Çözücü kanıtı YOK.** İki çözücü denemesi de (Mae Sa, sonra Ping + meydan) 45 sn sınırına takıldı. "Mekanik gerekli mi" (`--sil`) hiç tamamlanmadı. Kurucunun ilk işi `--parca <n>` ve `parca-lab --sil` olsun.
- Meydanın kestirmesi ayrıca arandı: alttaki ateş silinip 108 hızlı hat denendi. Tarama kanıt değildir.
- Sekiz denemenin hepsi harcandı. **Denenmeyenler:** parçaların birbirine bağlanışı, hatıra ve pul köşeleri, `denenmedi` yazılan bacalar, oklar, düşmanlar, boss, `verify-*` ve `sehir-hizli`.
- Meydandaki "A'ya erken binen usta" hattı son geometride 0,29 sn kaçırdı: doğru yolun payı 1,1 sn. İkisi arasındaki aralık budur; C'yi kaydırmadan önce iki sayıyı birlikte düşün.

## 1. His ve tempo

**His:** Avucunda sönmeye yüz tutmuş bir alevle koşar, son anda kâğıda dokunur ve şehrin üstüne sessizce yükselirsin.

| | Yer | Tempo | Oyuncunun sorusu | Eş |
|---|---|---|---|---|
| 1 | Tha Phae Kapısı | öğren | Alevi hangi yoldan götürürsün? | hendek `W` |
| 2 | Gece Pazarı | zamanla | Nerede beklersen alev bitmez? | tepsi `M` |
| 3 | Ping Nehri | düşün, nefes, koş | Köprü hangi uçtan sökülür? | çözülen köprü `õ` (havuz) |
| 4 | Bo Sang | ak | Hangi atış ateşten geçer? | bambu yayı `ı` (havuz) |
| 5 | Mae Sa | ters cevap | Fener başından yüksek: nasıl binersin? | şelale `;` (havuz) |
| 6 | Doi Suthep | sına | Ateşi ikinci kez alamazsan? | çan sırası `ß Š ø` (havuz) |
| M | Yi Peng gecesi | birleştir | Bu ateş kimin için? | iki ateş, üç fener |

Tempo eğrisi: alçak ve sıcak (1), sayarak bekleme ve fırlama (2), sakin köprü ve dönüş koşusu (3), en hızlı yer (4), şaşırma (5), uzun nefesli dönüş (6), gece ve en geniş gökyüzü (M). Ritim bloğu hiç yok.

**Alevin bilinmesi gereken dört kuralı (ölçüldü):**
- 7 sn yanar (düz koşuda ~43 karo). **Ateşin içinde duran için süre hep doludur.**
- Zıplama, baca sekmesi ve bambu atışı söndürmez. Dash ve yüzme söndürür; şelale söndürmez.
- Fener saniyede 2,9 karo yükselir, en çok **8 satır** (`:` 9 satır yukarıda bile olsa). Tepede 2,6 sn bekler.
- Zeminden tam 4 karo yukarıdaki fenere zıplayan dokunur ama binemez.

**Oda kalıbı.** Yüksek saçaktan girilir ve bulmaca yukarıdan bir bakışta görülür. Aşağıda çözülür, fenerle bir sonraki yüksek saçağa çıkılır. Çıkış saçağı ince (1 satır) ve tek başına zıplanamayacak yükseklikte, desteği en az 6 karo geride durur: duvara sekerek çıkılmaz. Saçağı bu ölçülerden alçaltan kestirme açar.

## 2 ve 3. Parçalar ve taslaklar

Taslaklarda `P` ve `E` yalnız denemenin başı ve sonudur.

### 1. Tha Phae Kapısı · "Alevi hangi yoldan götürürsün?"

- **İlk ipucu:** ateşin yanında bir fener, hendeğin ötesinde bir fener daha. Arada ıslak alt yol ve kuru kapı saçağı.
- **Birbirine muhtaç:** hendek olmasa alttan koşulur, birinci fener anlamsız kalır. Birinci fener olmasa alev hendeği geçemez.
- **Yanlış deneme:** alttan yüzen karşıya sönük varır, ikinci fener karanlık kalır. Geri yüzer, ateş hendeğin öbür yanında: ~6 sn, ölüm yok.
- **Çözüm:** (1) ateşten geç, (2) birinci feneri yak ve bin, (3) saçaktan hendeği atla, (4) aynı alevle ikinci feneri yak, (5) onunla çık.
- **Akan hat:** ateş → fener → kapının üstünden koşu → uzun iniş → fener. Tam 9,9 sn, zayıf 10,0. İkinci fenerde kalan alev 1,9 sn.
- **Güvenli öğretme köşesi (girişten önce, denenmedi):** 3 karo geniş bir baca, dibinde ateş, tepesinde fener. Duvardan sekerken alevin sönmediğini ölümsüz öğretir. **Baca 1.**
- Tabela dash'in alevi söndürdüğünü burada söyler; 5. parça bunu tersine çevirecek.

```
   0         1         2         3         4  
   0123456789012345678901234567890123456789012
 6                                        E
 7                               #############
 8                           :         #######
 9                                     #######
10                                     #######
11            :   ######               #######
12                   ##                #######
13                   ##                #######
14                                     #######
15                                     #######
16   P     ŋ  ŊŊŊ            ŊŊŊ       #######
17 ################WWWWWWWW###################
18 ################WWWWWWWW###################
19 ################WWWWWWWW###################
20 ###########################################
21 ###########################################
22 ###########################################
23 ###########################################
```

### 2. Gece Pazarı · "Nerede beklersen alev bitmez?"

- **İlk ipucu:** ateş tek başına bacanın dibinde yanar; üstte bir tepsi iki tezgâh damı arasında gidip gelir.
- **Birbirine muhtaç:** boşluk 9 karo: tepsisiz geçilmez, dash alevi söndürür. Tepsi sabit olsa bekleme sorusu kalmaz.
- **Yanlış deneme:** ateşi alıp hemen çıkan damda tepsiyi bekler, alev elinde söner. On ayrı anda denendi: beklemeyen ancak 3'ünde feneri yaktı. Damdan sokağa inilir, ateş iki adım ötede.
- **Çözüm:** (1) ateşin **içinde** dur, (2) tepsi karşı damdan dönmeye başlayınca sek, (3) damdan tepsiye, (4) karşı dama, (5) feneri yak.
- **Akan hat:** üç sekiş → dam → tepsi → dam → fener. 11,6 sn, fenerde kalan alev 1,4 sn. **Baca 2** yolun kendisidir.
- Öğrettiği "ateşte bekle" bilgisi 6. parçada tuzağa döner.
- **Ok (denenmedi):** karşı damın üstünde tek `<`, tepsinin gidişiyle aynı yönde okunur. Alev payı 1,4 sn olduğu için oku fenerden sonraki saçağa koy, tepsi hattına değil.

```
   0         1         2         3         4        
   0123456789012345678901234567890123456789012345678
 3                                              E
 4                                    ##############
 5                                :         ########
 6                                          ########
 7                                          ########
 8                                          ########
 9                                          ########
10                                          ########
11         ##                               ########
12         ##                               ########
13         ##                     ŊŊŊ       ########
14         ##   ######MMM      #####################
15         ##   ######             #################
16         ##   ######             #################
17              ######             #################
18              ######             #################
19   P        ŋ ######             #################
20 #################################################
21 #################################################
22 #################################################
23 #################################################
```

### 3. Ping Nehri · "Köprü hangi uçtan sökülür?"

- **İlk ipucu:** ateş köprünün tam ortasında, fener ise geldiğin kıyıda. Ağız dolusu ip sesi bastığın uçtan gelir.
- **Birbirine muhtaç:** köprü sağlam olsa ortadan dönülür. Ateş köprüde olmasa köprüye çıkmaya gerek yok.
- **Yanlış deneme:** ateşi alıp hemen dönen, kıyıya 6,4 karo kala sökülen uçta suya düşer (ölçüldü). Yüzerek kıyıya çıkar, köprü 2,5 sn'de örülür.
- **Çözüm:** (1) ateşi alsan da almasan da karşıya geç, (2) köprü yeniden örülene dek ~3 sn orada kal, (3) geri dön: bu kez sökülen uç arkanda, (4) ortadaki ateşten geç, (5) feneri yak. Ters cevap: **geri dönmek için önce ileri git.**
- **Akan hat:** dönüş koşusu, arkanda çözülen köprü, önünde ateş, fener. Tam 16,9 sn, zayıf 17,3; fenerde ~4,7 sn alev kalır.
- **Hatıra 1 (denenmedi):** karşı kıyıdaki 3 karo geniş balıkçı kulesinin tepesinde. Tırmanışı 3 saniyelik beklemeyi doldurur: köprü örülürken boş durulmaz. **Baca 3.** Kule, karşı kıyıyı kapatan duvarın önünde ve ondan ayrı olsun.

```
   0         1         2         3         4      
   01234567890123456789012345678901234567890123456
 6                                           E
 7   P             ###############################
 8 ######      :                                ##
 9 ##                                           ##
10 ##                                           ##
11 ##                                           ##
12 ##                                           ##
13 ##                                           ##
14 ##                                           ##
15 ##                                           ##
16 ##          ŊŊŊ            ŋ                 ##
17 ##################õõõõõõõõõõõõõõõõõõõ##########
18 ##################                   ##########
19 ##################WWWWWWWWWWWWWWWWWWW##########
20 ##################WWWWWWWWWWWWWWWWWWW##########
21 ##################WWWWWWWWWWWWWWWWWWW##########
22 ###############################################
23 ###############################################
```

### 4. Bo Sang Şemsiye Köyü · "Hangi atış ateşten geçer?"

- **İlk ipucu:** ateş yerde değil, şemsiyelerin arasında havada asılı. Yayın noktalı atış yolu ona değiyor ya da değmiyor.
- **Birbirine muhtaç:** ateşe yalnız yayla varılır; yayın atışı da ancak ateşten geçerse işe yarar.
- **4a, güvenli:** bekle, yay kendiliğinden atar, ateşten geçer, fenerin önüne iner. Fener ateşten 1,25 sn sonra yanar.
- **4b, sınav:** tepede dikenli açık şemsiye. **En uzun atış artık en iyisi değil:** 0,7 sn ve üstü dikene çarpar, 0,25 sn'den azı alevsiz ya da suya düşer. **0,3-0,6 sn** ateşten geçer.
- **Yanlış deneme:** kısa atış suya ya da alevsiz karşıya; yüzüp dönülür. Uzun atış dikende ölür: bayrak bu odanın saçağında olsun (~4 sn geri).
- **Çözüm:** yarı eğilmeyi noktalı yoldan okuyup bas, ateşten geç, inişten durmadan fenere.
- **Akan hat:** atış → alev → iniş → fener → ikinci yay. Şehrin en hızlı yeri.
- **Hatıra 2 (denenmedi):** 4b'nin çıkış saçağından sola atan `ğ`, şemsiyenin **üstündeki** kuruma tahtasına düşürür. Az önce kaçınılan şemsiyenin üstünde ödül durur. Tahtanın öbür ucundan odaya geri inilir.
- **Baca 4 (denenmedi):** iki kuruma rafı arasında, 4a saçağından 4b'ye iniş yerine çıkışlı kısa bir baca. Dibi güvenli zemin.

4a:
```
   0         1         2         3         
   0123456789012345678901234567890123456789
 7                                     E
 8                       ##################
 9                   :           ##########
10             ŋ                 ##########
11                               ##########
12                               ##########
13                               ##########
14                               ##########
15                               ##########
16                               ##########
17   P   ı           ŊŊŊ         ##########
18 ########       #########################
19 ########WWWWWWW#########################
20 ########WWWWWWW#########################
21 ########WWWWWWW#########################
22 ########WWWWWWW#########################
23 ########################################
```

4b:
```
   0         1         2         3         
   0123456789012345678901234567890123456789
 7                                     E
 8                      ###################
 9          ####### :            ##########
10           vvvvv               ##########
11                               ##########
12                               ##########
13             ŋ                 ##########
14                               ##########
15                               ##########
16                               ##########
17   P   ı          ŊŊŊ          ##########
18 ########     ###########################
19 ########WWWWW###########################
20 ########WWWWW###########################
21 ########WWWWW###########################
22 ########WWWWW###########################
23 ########################################
```

### 5. Mae Sa Şelalesi · "Fener senden yüksek: nasıl binersin?"

- **İlk ipucu:** fener başının 4 karo üstünde. Zıplayınca yanar ve sensiz uçar gider.
- **Birbirine muhtaç:** şelale kaya duvarını tutunulmaz yapar, geriye yalnız fener kalır. Fenersiz çıkış yok; şelalesiz duvar tırmanılırdı.
- **Yanlış deneme iki türlü:** hiç dash atmayan feneri kaçırır (2-3 sn sonra geri iner, ateş dipte). Erken dash atan alevi söndürür, fener karanlık kalır. Ölüm yok.
- **Çözüm:** (1) ateşi al, (2) feneri dokunup yak, (3) **sonra** yukarı dash: alevin işi bitti, sönmesi önemsiz. Dash penceresi 0,18-0,45 sn, zayıf oyuncuda 0,18-0,38.
- Ters cevap: dört parçadır yasak olan tuş burada anahtardır. Kaçırılan fener ayrıca meydanı hazırlar: **fener sensiz de uçar.**
- **5a, öğren** (`mae`): ateş fenerin tam altında, istediğin kadar denersin. **5b, sına** (`mae2`): ateş kıyıda, fenerin altı çatlak taş `X`; üç sıçrayış ve dash tek hatta akar (6,2 sn).
- **Pul `$` (denenmedi):** 5b'nin kıyısında, giriş saçağının altında `%` ağızlı 2 karo yüksek mağara. Şelalenin içine ya da su altına koyma. **Baca 5 (denenmedi):** mağaradan yukarı dönen ıslak olmayan yarık.
- 5b'de fenerin sol kenarı taş adanın sol kenarından bir karo içeride kalsın: hizalı olunca gelen zıplayış feneri erken yakıyor (denemede bir kez oldu).

5a:
```
   0         1         2         
   012345678901234567890123456789
 7                           E
 8              :   ;;###########
 9                  ;;###########
10                  ;;###########
11                  ;;###########
12                  ;;###########
13 ######           ;;###########
14                  ;;###########
15                  ;;###########
16              ŊŊŊ ;;###########
17                  ;;###########
18                  ;;###########
19  P            ŋ  ;;###########
20 ########WWWW#####WW###########
21 ########WWWW#####WW###########
22 ########WWWW#####WW###########
23 ##############################
```

5b:
```
   0         1         2         3 
   01234567890123456789012345678901
 6                             E
 7                :   ;;###########
 8                    ;;###########
 9                    ;;###########
10                    ;;###########
11                    ;;###########
12                    ;;###########
13 ######             ;;###########
14                    ;;###########
15                ŊŊŊ ;;###########
16                    ;;###########
17                    ;;###########
18                    ;;###########
19  P   ŋ    XX  XXXX ;;###########
20 ########WWWWWWWWWWWWW###########
21 ########WWWWWWWWWWWWW###########
22 ########WWWWWWWWWWWWW###########
23 ################################
```

### 6. Doi Suthep · "Ateşi ikinci kez alamazsan?"

- **İlk ipucu:** panoda 3-1-2. Ateş, 2 numaralı çanın altındaki alçak çan evinde: **ateşi alan 2'yi çalar.**
- **Birbirine muhtaç:** 1 ve 3 numaralı çanlara yalnız fener çıkarır. Fenerler ateş ister, ateş de çan sırasını bozar.
- **Yanlış deneme:** 3'ü çalıp alev tazelemeye inen, 2'yi yanlış sırada çalar ve başa döner (ölçüldü). 2. parçanın "ateşe dön" alışkanlığı burada tuzaktır.
- **Çözüm:** (1) ateşi al, (2) sağ fenerle 3'ü çal, (3) inmeden çan evinin damından sola koş, (4) aynı alevle sol feneri yak, 1'i çal, (5) şimdi ateşe gir: 2 sırası geldiği için kapıyı açar.
- **Akan hat:** çevresinde bir tam tur. Tam 17,6 sn, zayıf 17,7; sol fenerde kalan alev 1,2 sn. Süre sayılan yalnız ilk yarıdır.
- **Hatıra 3 (denenmedi):** iki fenerin arasındaki hattın tam üstünde, damdan zıplayınca alınır: doğru yolu bulanın ödülü. **Baca 6 (denenmedi):** kapıdan sonra, tapınak merdiveninin yan duvarları arasında, meydan kapısına çıkış.
- İlk ateş alışında da "yanlış" sesi çıkar (ilerleme zaten sıfır, zararsız). Tabela bunu ipucuna çevirsin.
- Çan evinin üstündeki altın kule **katı olmayan süs** olsun: katı olursa çanlara tırmanılır.

```
   0         1         2         3         4  
   0123456789012345678901234567890123456789012
 0                                     Š
 1                                     Š
 2                                     Š
 3                                     Š
 4                                     Š
 5                                     Š
 6                                     Š
 7                                     Š
 8           ß          ß              Š
 9                                     Š
10                                     Š
11                                     Š
12          :           :              Š
13 ######                              Š
14                               ######Š
15                                     Š
16    ø                                Š
17                ###                  Š
18                 ß                   Š
19  P       ŊŊŊ    ŋ    ŊŊŊ            Š   E
20 ########WWWWW#######WWWWW##################
21 ########WWWWW#######WWWWW##################
22 ########WWWWW#######WWWWW##################
23 ###########################################
```

**Ölçüt sayımı (hesap, `city-check` koşulmadı).** Çizilen çekirdeklerde ana yolda 49 zamanlama karosu (fener 30, ateş 8, `X` 6, `M` 3, `ı` 2). Türler `Ŋ ŋ M X ı` ve eklenecek `ğ`, `<` ile 7. Baca hedefi 6: çekirdekte denenen yalnız Gece Pazarı'nınki. Düz yol 16 sütunu aşmasın diye çıkış saçakları kısaltılır. `õ` ve `ß Š ø` zamanlama sayılmaz.

**Süre (hesap).** Ana yol çekirdekleri toplam ~75 sn, meydan 15,5 sn. Bağlantılar ve bacalarla 140 sn altında kalmalı; `solver-time` ölçecek.

## 4. Meydan yolu: Yi Peng gecesi

**Bulmaca: "Bu ateş kimin için?"** Aşağıdaki ateş fenerin, taraçadaki ateş yolcunundur.

```
   0         1         2         3         4         5      
   012345678901234567890123456789012345678901234567890123456
 1                       !
 2                       ##
 3
 4                          :
 5     ##
 6     ##            #####
 7     ##    ŋ
 8     ##   ##  :           ŊŊŊ
 9     ##   ##                                           E
10     ##   ##                                    ##########
11     ##   ##                                :         ####
12     ##   ##                                          ####
13     ##   ##                                          ####
14     ##   ##                                          ####
15     ##   ##                                          ####
16     ##   ##  ŊŊŊ                                     ####
17                                                      ####
18                                                      ####
19  P            ŋ                            ŊŊŊ       ####
20 ###########################WWWWWWWW######################
21 ###########################WWWWWWWW######################
22 ###########################WWWWWWWW######################
23 #########################################################
```

- **İlk ipucu:** aynı gökyüzünde üç fener, iki ateş. A'nın tepesi taraçayla aynı hizada: köprünün eksik parçası.
- **Yanlış deneme:** bacadan taraçaya çıkıp ateşi alan, A'yı yerde bulur. Üstüne atlayıp yükselirken alev biter; C'ye 1,2 sn geç kalır. Yüzerek ya da yürüyerek başa ~5 sn.
- **Çözüm:** (1) alttaki ateşle A'yı yak ve **binme, bırak gitsin**, (2) bacadan taraçaya çık, (3) oradaki ateşi al, (4) A tam gelmiş, üstünden geç, (5) dam, sonra B: basınca kalkar, (6) göletin üstünden atla, (7) C'yi canlı alevle yak ve çık.
- **Akan hat:** fenerlerin üstünde yürüyüş. Tam 15,5 sn, zayıf 15,5; C'de kalan alev 1,1 sn.
- **Kilit:** A'nın yükselişi alevi yer. Alttaki ateş silinince 108 hızlı hattın hiçbiri C'yi yakmadı; en iyisi 0,29 sn geç kaldı. Dam bir satır alçak, C bir sütun soldayken 90 hattın 30'u geçiyordu: **damın satırı (6) ve C'nin sütunu (43) değişmesin.**
- **Mae Sa hüneri burada da işler:** A'ya dokunup dash'le binen bacayı atlar ama aynı sürede varır. Kestirme değil, ustanın imzası. C'de işlemez: alev canlı olmalı.
- **Nazar boncuğu:** B'nin üstünde küçük bir çatı. Herkes B'den hemen sağa atlar; bir an kalıp yükselen görür. Bedeli alevdir: boncuğu alan C'ye sönük varır, bir tur daha atar (ölçüldü, tam ve zayıf). Boncuk kalıcı, sıkışma yok. Meydanlı kişi bunu söylesin: "Önce onu al, sonra acele et."
- Genişlik 57 + geliş 6 = 63 sütun (sınır 78). Yasak karakter yok, tek `!`.

**Boss arenası (kayıt hazır, dokunma):** `shield + rain`, öfkede `crush`.
- Düz zemin, en az 16 karo; `crush` için 8 karodan dar cep yok. Tepede damlaları kesen tavan ya da saçak olmasın.
- Zeminde **ateş ve fener olmasın**: fener şemsiyeden kaçış asansörüne döner.
- Geceyi gökyüzü taşısın: uzakta yükselen fenerler, yerde boya lekeleri. Bayrak kapıdan hemen önce.

## 5. Kaplama, süs, kişi, tabela

| | `PART_LOOKS` | Süs ve sahne (çizer) | Işık |
|---|---|---|---|
| 1 | mat `brick`, cap `dry`, kızıl kiremit | alçak burçlar, hendekte nilüfer, güvercinler | ikindi |
| 2 | mat `quadratum`, cap `pflaster`, chip `boards` | tezgâh tenteleri (poster, banner), kâğıt fener dizisi, buhar | alacakaranlık |
| 3 | mat `earth`, cap `grass` | bambu ayaklar, bench, reeds, uzakta demir köprü silueti | akşam pusu |
| 4 | mat `sand`, cap `dune`, chip `papier` | kuruyan şemsiyeler, boya kapları (pot), bale | parlak öğle |
| 5 | mat `mossy`, cap `grass`, accent `wet` | kademeli kaya, eğrelti, mound, vine | orman gölgesi |
| 6 | mat `marble`, cap `cini`, altın pal | naga korkuluklu merdiven, altın kule (süs), küçük çanlar, plaque | altın saat |
| M | mat `ashlar`, cap `stone`, koyu pal | gökyüzünde ve gölette yansıyan fenerler, paperLamp | gece |

Hatıra önerisi: **Khao Soi Kâsesi**. Takma ad önerisi: "Feneri Göğe Emanet Eden Şehir". TASLAK düşmanlar (domuz, arı) uygun; at dost kalır. **Düşman önerisi (denenmedi):** 2. ve 3. parçanın çıkış saçağında `e`, 4a'nın saçağında `f`. Alev taşınan hatta düşman yok: bir çarpma bulmacayı değil sinirini bozar.

**Kişiler** (adlar oyunda geçmiyor, `grep` ile bakıldı; görünüşler çeşitli olsun):
- **Buakham** (1, kapıda çiçek satan teyze): "Kapının altı ıslak, üstü kuru. Alev hangisini sever?"
- **Inthorn** (3, balıkçı amca): "Bu köprü bastığın yerden küser. Karşıda biraz soluklan, barışır." Kuledeki hatırayı da o anlatır.
- **Duangta** (4, şemsiye ustası genç): "En çok gerilen yay en iyi atış değildir." Şemsiyenin üstünü gösterir.
- **Wichai** (5, orman bekçisi): "Suyun sesi kayanın arkasını saklar." Pulun yeri.
- **Saengdao** (M, fener ustası nine): "İlk ateş fenerin, ikincisi senin."
- Yedek adlar: Kanlaya, Nopparat, Thongdi, Chanthip.

**Tabelalar** (ne yapılacağını söyler, çözümü vermez):
1. "Ateşi al, sönmeden fenere dokun. Dash ve su söndürür."
2. "Ateşin yanında duranın alevi eksilmez."
3. "İp köprü ilk bastığın uçtan çözülür."
4. "Yay gerildikçe uzağa atar. Yolunu noktalardan oku."
5. "Fener yandıysa alevin işi bitmiştir."
6. "Panodaki sırayla çal. Ateşin üstündeki çan da sayılır."
- Meydan: "Fener sensiz de yükselir."

**Bilgi önerileri (kaynaktan doğrulanmadı, yazmadan önce bak):** şehrin 1296'da Lanna başkenti olarak kuruluşu; Bo Sang'ın dut kabuğu kâğıdından şemsiyeleri; Mae Sa'nın kademeleri; Doi Suthep'in üç yüzden fazla basamağı ve naga korkulukları; Yi Peng'in çoğunlukla kasım dolunayına gelmesi. Tapınakta espri yok; çevresinde mumla dolaşma geleneği yalın anlatılsın.

## 6. Riskler ve kurucuya notlar

1. **Taşınan alev.** Çıkış fenerinden inen oyuncunun alevi bitmemiş olabilir (4a'da ~3 sn). Bir sonraki odanın fenerine yol en az 20 karo olsun ya da araya sığ su koy. En hassas yer 2 → 3: Ping'in feneri giriş saçağının hemen dibinde.
2. **Saçak ölçüsü.** Zıpla + yukarı dash 98 px çıkarır (~6 karo). Çıkış saçağı fenerin tepesinden bir satır yukarıda, zeminden en az 10 satır yüksekte, desteği 6 karo geride. Fenerle saçak arası **1 karo**: 2 karoda zayıf oyuncu kaçırıyor.
3. **Her bayraktan sonra ateş.** Ölünce alev sıfırlanır, fenerler eve döner. Bayrağı odanın giriş saçağına koy; köprü, taraça ve fener üstüne asla.
4. **Feneri zemine gömme.** `##ŊŊŊ##` yazılırsa alevli yürüyen 16 evrenin 9'unda çukura düşüyor. Fener hep zeminin bir satır üstünde.
5. **Çözücü patlaması.** En ağırı Mae Sa (yüzme × fener), sonra Doi Suthep (iki fener × çan), sonra meydan (üç fener). Çare: suyu ve boş zemini daralt, her odayı ayrı tut, odada tek saatli şey bırak. Gece Pazarı'na ikinci platform ekleme.
6. **Doi Suthep'te çatı.** Çanların 5 karo çevresine ayak basılacak taş koyma; `Š` sütunu tepeye dek ve önünde saçak.
7. **Kilit rolü olan su.** Tha Phae'nin hendeği ve Mae Sa'nın şelalesi silinirse parça geçilmez olmaz, kolaylaşır: `--sil` burada "gereksiz" der. Doğru sınama `Ŋ` ya da `ŋ` silmektir; hendeği `#` yapınca birinci fenerin boşa düştüğüne de bak.
8. **Mae Sa ipucu.** Dash'i kimse denemezse oyuncu takılır. Tabela 5 bunun için var; gerekirse giriş saçağında aynı hareketi yapan zararsız bir fener göster.
9. **Kaçan nazar.** Boncuk ikinci tur ister. Oynarken uzun gelirse C'yi değil, boncuğun çatısını B'ye yaklaştır.

**Motor ve araç kusurları** (düzeltilmedi):
- `;` alevi söndürmüyor (içinde 1 sn durunca 4,8 sn alev kaldı); ipucu kartı "su söndürür" diyor. Tasarım buna dayanmaz.
- `bolumler.md` fener tırmanışını "en çok 10 karo" diyor, motor 8'de sessizce duruyor: `Ŋ` satır 16, `:` satır 6 → tepe satır 8.
- Zemine gömülü fener: 4. madde.
- Kod okumasından: fener katı karodan geçiyor; `:` yalnız fenerin ilk sütununda okunuyor. Uyarı yok.
- Dash hakkı yokken dash tuşuna basmak da alevi söndürüyor.
- `õ` `challenge.ts`'te hiçbir kümede değil: köprülü bölüm "engelsiz düz yol" sayılır.
