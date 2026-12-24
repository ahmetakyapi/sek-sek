# Karlovy Vary · bölüm tasarımı (`karlovyvary`, Çok Zor)

Karolar: `ē` baloncuk (omurga), `V` buhar, `Ç İ` füniküler, `ù Ý` havuz ve vana, `X` çatlak gofret, `ô` kum saati, `û Û` körük bacası, `ß ø Š` kadehler.
Ritim bloğu `{ }` **hiç yok**. Taslaklar denenen dosyaların kendisidir: `tasarim/karlovyvary/p1…p6.txt`, `meydan.txt` (`P` yalnız deneme başlangıcı, gerçek yolda silinir).

## 0. Kanıtın sınırı (önce oku)

8 denemenin 8'i kullanıldı. Kanıt **tuş tuş oynatmadır** (tam oyuncu; çoğunda zayıf oyuncu da).
**Çözücü hiçbir çekirdeği baştan sona çözmedi**: makine doluydu, arama başına 1-3 işlemci saniyesi düştü. İki deneme (3 ve 5) çıktısız süre aşımına gitti; ikisinde de `exitOnly`'yi
ben unutmuştum. Geçilmez kararı da çıkmadı. `--sil` gereklilik denemesi çözücüyle **yapılamadı**; aşağıdaki "gerekli" sözleri ya oynatılmış kestirme denemesidir ya ölçü hesabıdır, hangisi olduğu yazar.
Haritacının ilk işi: makine boşken her çekirdekte `--sil=ē` ve eş mekaniğin `--sil`'i.

## 1. His ve tempo

**His:** İçindeyken dünya sana dokunamaz; hüner, sana dokunmasını ne zaman isteyeceğini bilmekte.

| # | Yer | Tempo | Soru | Eş | Yükseklik (zemin satırı) |
|---|---|---|---|---|---|
| 1 | Mlýnská kolonáda | öğren | Nerede patlatmalı? | baca | 20 → 8 |
| 2 | Vřídlo | "hah" | İçinde mi, dışında mı? | `V` | 20 → 4 |
| 3 | Diana | ak | Yukarı çıkmak için neden inene binilir? **(ters)** | `Ç İ` | 8 → 3 |
| 4 | Teplá kıyısı | nefes, düşün | Uçarken neyi değiştiriyorum? **(ters)** | `ù Ý` | 17 → 11 |
| 5 | Grandhotel Pupp | cesaret | Dikene bilerek sürer misin? **(ters)** | `v` + dash | 20 → 20 |
| 6 | Gofret fırını | birleştir | Dünyayı hangi an durdurmalı? | `X` + `ô` | 20 → 3 |
| M | Moser camhanesi | zarif düşünce | Üç kadeh tek nefeste nasıl çalınır? | `ß Š` | 20 → 23 |

Parçalar arası inişler (8→20, 4→8, 3→17, 11→20, 3→20) çatlak taş ya da kısa basamaktır: çözücü Aşağı basmaz. Her iniş bir nefes ve bayrak yeridir.

## 2. Parçalar

### Parça 1 · Mlýnská kolonáda (değirmen sütunları): "Nerede patlatmalı?"
- **İlk görülen:** çatıdaki yuvarlak göz ve tam altında parlayan baloncuk. Yanda kapısı çatı hizasında bir kule.
- **Muhtaçlık:** çatıya (8 satır) yalnız baloncuk çıkarır; ikinci baloncuğa yalnız kule bacası.
- **Doğru:** baloncuğa bin → gözden çık, patlat, çatıya in → kapıdan bacaya, iki sekiş → duvar üstünden sağa yürü, ikinci baloncuğa düş → sağa süz → galerinin üstünde patlat.
- **Hatıra 1:** galerinin tepesindeki ışıklık (52,1). Patlatmayan, içinde kalıp oraya yükselen alır; sonra süresi dolar, galeriye düşer.
- **Yanlış:** erken patlatan güvenli sokağa iner, (40,18)'deki baloncukla yeniden dener. Ölüm yok.
- **Akan hat:** göz → çatı → iki sekiş → süzülüş → galeri, yaklaşık 10 sn.
- **Denendi:** yol iki bölümde oynatıldı (başlangıç → baca tepesi 6,3 sn; baca tepesi → galeri), ikisi de tam ve zayıf oyuncuda geçti. Hatıra 1 tam oyuncuyla alındı. İki yarı kesintisiz tek koşuda birleştirilmedi.
- **Eksik:** sağdaki sokak 17 sütun düz (sınır 16): baloncuk 3'ün iki yanına dik inen iki `X` tente ya da bir düşman koy.

```
   0         1         2         3         4         5       
   0123456789012345678901234567890123456789012345678901234567
 0 #                             #####################   ####
 1 #                             ##################### C ####
 2 #                             #####################   ####
 3 #                             #                       ####
 4 #                             #                       ####
 5 #                             #   # ē                 ####
 6 #                             #   #
 7 #                             #   #
 8 #                             #   #            ###########
 9 #                                 #            ###########
10 #                                 #                   ####
11 ##################   ##############                   ####
12 ##################   ##############                   ####
13                                   #                   ####
14                                   #                   ####
15                                   #                   ####
16                                   #                   ####
17                                   #                   ####
18                    ē              #     ē             ####
19    P                              #                   ####
20 ##########################################################
21 ##########################################################
22 ##########################################################
23 ##########################################################
```

### Parça 2 · Vřídlo (gayzer): "İçinde mi, dışında mı?"
- **İlk görülen:** buhar sütununun tepesinde kristal dişler, dişlerin arasında tek boşluk ve ardında pul. Baloncuk buhara girince **hiç hızlanmaz**: tuhaf olan bu.
- **Muhtaçlık:** nehri (15 sütun, öldürür) yalnız baloncuk geçer; kuyudan yalnız buhar çıkarır, o da ancak baloncuğun **dışındaki** yolcuyu.
- **Doğru:** bin, sağı bırakma, buharın içinden aynen geç → karşı kıyıda patlat → ince şelaleden kuyunun buharına yürü → 170 px/sn fırla → tepede sağa in.
- **Pul:** dişlerin boşluğunun altında (17-18. sütun) patlat; buhar seni cebe atar, sola yürü (8,5), soldan sahanlığa inersin.
- **Yanlış:** erken patlatan ya dişe ya suya gider, bayrak sahanlığın başında olduğundan bedeli ~2 sn.
- **Denendi:** yol tam ve zayıf oyuncuda 7,4 / 7,3 sn; pul alındı ve geri dönüldü. **Kestirme bulundu ve kapatıldı:** ilk taslakta (`p2eski`) Aşağı'ya dokuna dokuna buharda süzülerek baloncuksuz geçiliyordu. Yeni taslakta buhardan önce 9 sütun açık su var: aynı numara dash'le bile suda bitiyor. **Bu 9 sütunu kısaltma.**
- **Parça başı:** buhar kabuğu (`X`, 6 karo, altı sığ ve güvenli) çatlak taşı burada öğretir; 6. parça bunu bilen oyuncu ister.

```
   0         1         2         3         
   0123456789012345678901234567890123456789
 0 #############################
 1 #############################
 2 #############################;VVV;
 3 #               VVV##########;VVV;
 4 #               VVV##########;VVV;######
 5 #       $       VVV##########;VVV;######
 6 #   ############VVV##########;VVV;######
 7 #       vvvvvvvvVVVvvv      #;VVV;######
 8 #               VVVVV       #;VVV;######
 9 #               VVVVV       #;VVV;######
10 #               VVVVV       #;VVV;######
11 #               VVVVV       #;VVV;######
12 #               VVVVV       #;VVV;######
13 #               VVVVV       #;VVV;######
14 #               VVVVV       #;VVV;######
15 #               VVVVV       #;VVV;######
16 #               VVVVV       #;VVV;######
17 #               VVVVV        ;VVV;######
18 #               VVVVV        ;VVV;######
19 # P    ē        VVVVV        ;VVV;######
20 #######         VVVVV ##################
21 #######         VVVVV ##################
22 #######~~~~~~~~~~~~~~~##################
23 #######~~~~~~~~~~~~~~~##################
```

### Parça 3 · Diana füniküleri: "Yukarı çıkmak için neden inene binilir?" (cevap ters)
- **İlk görülen:** kule tepede, kabin ise yalnız aşağı gidiyor; baloncuk hattın hemen üstünde asılı.
- **Muhtaçlık:** baloncuk istasyondan uzak (dash'li atlayış yetmez), zeminden yüksek (yukarı dash yetmez): ona ancak yoldaki kabinden yetişilir.
- **Doğru:** kabine bin → baloncuğun altına gelince düz zıpla → tavanın altından sağa süz → kule kuyusunda **patlatma, içinde kal** → tepeyi geçince sağa kay ve in.
- **Yanlış:** kaçıran vadiye iner, ölmez: 2,5 sn sonra evine dönen kabine binip aynı yerden yeniden zıplar ya da soldaki bacadan istasyona çıkar.
- **Akan hat:** kabinin çanı → iniş → sıçrayış → süzülüş → kuyudan gökyüzüne.
- **Denendi:** zıplama penceresi durunca 2,4-2,8. saniye arası, ~0,4-0,5 sn; tam ve zayıf oyuncuda aynı. İstasyondan atlama (dash'li) ve zeminden yukarı dash baloncuğa **yetişmedi**.
- **Kanıtsız kalan:** kuleye ayak basmak. Oynatmada yolcu kuyuda patlatıp sekti, kule zemininin üstüne (0,6. satır) çıktı ama sağa inemeyip geri düştü. İki çare birlikte: yolu "içinde kal" diye kur (hesapla süre yeter: 5 sn'nin ~2 sn'si artıyor) ve kule zeminini 4. satıra indir. **İlk doğrulanacak yer burası.**

```
   0         1         2         3     
   012345678901234567890123456789012345
 0 #########################
 1 #########################
 2 #########################
 3 #########################   ########
 4              ############   ########
 5              ############   ########
 6              ############   ########
 7      P ÇÇÇ   ############   ########
 8 ##   ##      ############   ########
 9 ##   ##      ############   ########
10 ##   ##                          ;##
11 ##   ##                          ;##
12 ##   ##                          ;##
13 ##   ##                          ;##
14 ##   ##           ē              ;##
15 ##   ##                          ;##
16 ##   ##                          ;##
17 ##   ##                          ;##
18 ##   ##                          ;##
19 ##   ##                          ;##
20 ##                               ;##
21 ##                   İ           ;##
22 ####################################
23 ####################################
```

### Parça 4 · Teplá kıyısı: "Uçarken neyi değiştiriyorum?" (boşalt ki dolsun)
- **İlk görülen:** dolu havuz, ortasında sarkan duvar ve uçuş yolunun tam üstünde bir vana çarkı. Oyuncunun yanında da aynı çark var.
- **Muhtaçlık:** bendi yalnız baloncuk aşar, ama uçuş hattı pencerenin vanasına değer ve suyu tersine çevirir. Dikenli dibi yalnız su geçirir.
- **Doğru:** önce yanındaki vanaya zıpla, havuzu **boşalt** → bin, bendi aş; pencere vanası havuzu doldurur → patlat, suya düş → sarkan duvarın altından yüz → kıyının dibinden sıçra.
- **Yanlış:** dolu havuza uçan, havuzu kendisi boşaltır ve kuru dibe iner. Ölmez: solda diken yok. Bendin arkasına tırmanıp pencere vanasına yeniden değer, su gelir.
- **Hatıra 2:** kuru dipte (19,19); yanlışı yapan zaten bulur, doğruyu yapan dalar. Yanılmak ödüllüdür.
- **Parçanın başı:** küçük havuz ve tek vana: "doldur, yüz, geç". Asıl havuz bu alışkanlığı ters çevirir.
- **Denendi:** iki mantık da oynatıldı (boşaltıp uçunca doluyor, dolu uçunca boşalıyor); yüzüş tam ve zayıf oyuncuda ölümsüz. Çözücü sağ kıyıya ayak bastı (yolu okunmadı). Su yarı doluyken sağa koşan bir kez dikende öldü: dikeni 24. sütundan erken başlatma.
- **Hesapla:** baloncuksuz bent aşılmaz (8 satır, yanında `;`), kuru dipten 11 sütun diken dash'le aşılmaz (~8).

```
   0         1         2         3         4 
   012345678901234567890123456789012345678901
 0 ########################
 1 ########################
 2 ########################
 3 ########################
 4 ########################
 5 ########################
 6 #               Ý     ##
 7 #            ;        ##
 8 #            ;        ##
 9 #            ;###     ##
10 #            ;###     ##
11 #            ;###ùùùùù##ùùùùùùùùùùù#######
12 #            ;###ùùùùù##ùùùùùùùùùùù#######
13 #            ;###ùùùùù##ùùùùùùùùùùù#######
14 #   Ý        ;###ùùùùùùùùùùùùùùùùùù#######
15 #            ;###ùùùùùùùùùùùùùùùùùù#######
16 # P     ē    ;###ùùùùùùùùùùùùùùùùùù#######
17 #################ùùùùùùùùùùùùùùùùùù#######
18 #################ùùùùùùùùùùùùùùùùùù#######
19 #################ùùCùùùù^^^^^^^^^^^#######
20 ##########################################
21 ##########################################
22 ##########################################
23 ##########################################
```

### Parça 5 · Grandhotel Pupp balo salonu: "Dikene bilerek sürer misin?" (cevap ters)
- **İlk görülen:** tavandan yere dek inen kristal perdeler; ne altı ne üstü boş. Dört parçadır kaçtığın şeyin içinden geçeceksin.
- **Muhtaçlık:** perde baloncuğu yolcunun yerine patlatır ve 0,4 sn korur; perdeyi o koruma, çift perdeyi koruma + dash geçirir.
- **Doğru:** bin, sağı bırakma, çarp, geç → sonraki baloncuğa in → çift perdede çarpınca hemen dash.
- **Ritim:** tek, **çift**, tek, **çift**. Salon tek tuş + iki dash ile 7,5 sn.
- **Yanlış:** perdeden önce kendi patlatan ya da dash atan ölür; bayrak salonun kapısında.
- **Hatıra 3:** üçüncü baloncukta sağa sürmeyip tavandaki locaya yüksel, orada **kendin** patlat (31,5). Salonun tek "kendin patlat" anı.
- **Süs değil, eş:** ikinci ile üçüncü baloncuk arasına bir sarkaç avize `ö` (6 karo, parçada tek), perdenin **dışında** isteğe bağlı kestirme olarak.
- **Çıkış:** sahne arkası bacası (3 geniş, 5+ yüksek), kendi başına okunan kısa tırmanış.
- **Denendi:** bütün salon ölümsüz, tam 7,5 sn, zayıf 7,8 sn. Çift perdede dash penceresi çarpıştan sonra **0-0,36 sn**, iki oyuncuda da aynı; önce basan ölür. Hatıra 3 alındı. Avize ve çıkış bacası **denenmedi**.
- **Elenen fikir:** iki kristal halkalı buhar banyosu (`p5b`): bekleyeni öldürüyordu, haksız.

```
   0         1         2         3         4         
   01234567890123456789012345678901234567890123456789
 0 ##################################################
 1 ##################################################
 2 ##################################################
 3 ###########################      #################
 4 ###########################      #################
 5 ###########################    C #################
 6 ###########################   ####################
 7 ###########################   ####################
 8 ###########################   ####################
 9 #          v          vv          v       vv
10 #          v          vv          v       vv
11 #          v          vv          v       vv
12 #          v          vv          v       vv
13 #          v          vv          v       vv
14 #          v          vv          v       vv
15 #          v          vv          v       vv
16 #          v          vv          v       vv
17 #          v          vv          v       vv
18 #          v          vv          v       vv
19 # P   ē    v     ē    vv    ē     v   ē   vv
20 ##################################################
21 ##################################################
22 ##################################################
23 ##################################################
```

### Parça 6 · Gofret fırını: "Dünyayı hangi an durdurmalı?" (üçü birden)
- **İlk görülen:** sol alttaki dehlizden kilerdeki baloncuk görünür. Binen, gofret kapağın **altında** kalır: sorun önce gösterilir, sonra yukarı çıkılır.
- **Muhtaçlık:** kapak (`X`) üstüne basılınca kırılır, 2,6 sn sonra kapanır; kilerden dönüş bundan uzun. Kapağı açık tutan tek şey kum saati, çıkışa yetişen tek şey baloncuk.
- **Doğru:** körük bacasından çık → gofretin üstünden koş (kırılmaya başlar) → geri zıpla, **havadayken** saati al → kilere düş → sağa koş, bin, sola süz → donmuş delikten yüksel → çıkışın hizasında patlat, sağa in.
- **Yanlış:** saati önce alan gofreti kıramaz (dünya durmuştur). Saati almayan kapalı kapağın altında patlar. İkisi de öldürmez: dehliz bacaya geri götürür (baloncuk aşağı gidemediği için kestirme olmaz), saat 9 sn'de dolar.
- **Denendi:** doğru sıra tam 8,9, zayıf 8,6 sn. Saatsiz: kapakta kaldı. Saat önce: gofret kırılmadı. Körük bacası ve son sahanlığa iniş **denenmedi**: oynatma bacanın üstünden başladı, delikten çıkan yolcu sola/sağa zemine indi. Çıkış 3. satırda; baloncuk ~5,4. satıra vardığında patlatmak yetmedi, **3. satırı geçene dek içinde kalıp sonra sağa** gidilmeli. Süre dar gelirse çıkışı 5. satıra indir.

```
   0         1         2         3 
   01234567890123456789012345678901
 0   #
 1   #
 2   #
 3   #                #############
 4   #                      #######
 5   #                      #######
 6   #                      #######
 7   #                      #######
 8   #            ô         #######
 9   #                      #######
10   #                      #######
11   #û   Û######XXX###############
12   #û   Û######   ###############
13   #û   Û##              ########
14   #û   Û##              ########
15   #û   Û##              ########
16   #û   Û##            ē ########
17   #û   Û##   ###################
18              ###################
19 P            ###################
20 ################################
21 ################################
22 ################################
23 ################################
```

### Ölçütler (sayan betikle, çekirdekler uç uca)
Bugün: baca **5**, zamanlama **32**, tür **6** (`ē Ç X û Û ô`), düz yol 25 (parça birleşimlerinde). Gereken 6 / 40 / 7 / ≤16. Kalanı fikrin içinden gelir:

| Ek | Yer | Kazanç |
|---|---|---|
| sahne arkası bacası | parça 5 çıkışı | baca 6 |
| buhar kabuğu `X` × 6 | parça 2 başı | zamanlama 38 |
| avize halatı `ö` × 6 | parça 5 | zamanlama 44, tür 7 |
| fırın oku `>` × 1 | parça 6, körük bacasının üst satırında, hattında bayrak yok | 45, tür 8 |

## 3. Meydan yolu · Moser camhanesi: "Üç kadeh, tek nefes"
- **Pano:** `øøøø` = 1-3-2. Kadehler soldan sağa: 1 sol alçak (14,12), 2 geçitte (19,18), 3 sağ yüksek (20,6).
- **Tuhaflık:** ikinci kadeh, baloncuğa giden tek geçitte asılı: her turda çalar ve yarım diziyi siler. Demek ki 1 ve 3 **tek uçuşta** çalınmalı, 2 ise dönüşte kendiliğinden doğru sıraya düşer. Kusur gibi duran kadeh çözümün son notasıdır.
- **Doğru:** bin → delikten yüksel → sola, 1 → geniş yay çizip sağa, 3 → patlat → delikten in → 2'nin önünden geç: ayağının altındaki kapı (`ŠŠ`) açılır, camhanenin altından meydana düşersin.
- **Kaçılmaz:** iç duvarlarda soğutma suyu (`;`), salona tek delik. **Ölüm yok**, yanlış uçuş ~10 sn.
- **Nazar `!`** (13,8): 1. kadehten sonra "yanlış" yana, sola devam eden alır; o uçuşta diziyi bitiremez, yeniden uçar.
- **Denendi:** bütün dizi tam 13,3, zayıf 13,4 sn; kapı açıldı, yolcu tünele indi. Dönüş anı 0-0,2 sn kaysa da altı denemenin altısı geçti. Boncuk alındı. Tünelin sonundaki çıkış oynatılmadı.
- `Š` ilk kez zemin kapağı olarak kullanılıyor: çizimi dikey tahta + pirinç kuşak; ekranda kapak gibi okunuyor mu, önizlemede bak.

```
   0         1         2         3         
   0123456789012345678901234567890123456789
 0 ########################################
 1 ########################################
 2 ###########;           ;################
 3 ###########;           ;################
 4 ###########;           ;################
 5 ###########;           ;################
 6 ###########;        ß  ;################
 7 ###########;           ;################
 8 ###########; !         ;################
 9 ###########;           ;################
10 #         #;           ;################
11 #         #;           ;################
12 #         #;  ß        ;####
13 #         #;           ;####
14 #         #;           ;####
15 #         #;           ;####
16 #  øøøø   ######   #########
17 #         ######   #########
18 #                  ß  ######
19 # P                  ē######
20 ###################ŠŠ#######    ########
21 ###################            #########
22 ###################            #########
23 ########################################
```

**Boss · Porselen Kupa** (`game/boss.ts`, kayda dokunma: can 4, `volley` + `pull`, öfkede `squeeze`, hız 0,95): arena düz ve boş olsun, baloncuk koyma (yolcuyu yorgunluk anında havada tutar).
Tabela: "Kupa seni içine çekerken kenara koş; sıkıştırınca alçak perdenin üstünden atla, yükseğin altında dur."

## 4. Çizer, kişi, tabela
Kaplama ve süs sırası `terrainDraw.ts` / `terrainProps.ts` kaydındadır, parçalar ona göre dizildi:

| # | Zemin | Süs | Sahne isteği |
|---|---|---|---|
| 1 | quadratum + calçada | bank, saksı, fener | çatı gözünden inen ışık |
| 2 | strata + taş | küp, korkuluk, taş yığını, pas | dişler: damlataş kabuğu |
| 3 | toprak + çimen | taş yığını, tümsek, balya | ağaç arası ray, tepede kule |
| 4 | yosunlu taş | korkuluk, saz, saksı, kuğu kayığı | pirinç vana çarkı, su izi çizgisi |
| 5 | gül mermer + zsolnay | saksı, korkuluk, fener | `v` perde: kristal sarkıt gibi, ama tehlike hattı siyah kalsın |
| 6 | kafes desenli mermer | sandık, çuval, fıçı | `X` yuvarlak gofret desenli |
| M | `glassworks` salonu | | kadehler ışık alsın, `;` soğutma suyu |

**Kişiler** (adlar `game lib components` içinde arandı, hiçbiri yok):
- **Gofretçi Božena** (usta, 1): hatıraların üç yeri. "Biri sütunların ışıklığında, biri havuzun dibinde, biri locada. Üçü de acele edene görünmez."
- **Květa Teyze** (teyze, 2): "Buhar baloncuğu tanımaz, seni tanır. Dışarıdayken sor ona."
- **Kabinci Otakar** (amca, 3): "Kuleye mi? O zaman aşağı inen kabine bin, gülme."
- **Radek** (genç, 5): "Gayzerin dişlerinde bir boşluk var; orada nefesini bırakan bir şey bulur." (pul)
- **Cam Ustası Hedvika** (meydan): "Geçitteki kadeh hep çalar. Kızma ona, sırasını bekliyor."

**Tabelalar:** 1 "Zıpla, patlat. Ya da patlatma." · 2 "Buhar baloncuğa dokunmaz." · 3 "Aşağı inen de yukarı götürür." · 4 "Çark suyu tersine çevirir." · 5 "Kristal önce baloncuğu kırar; çift perdede hemen dash." · 6 "Gofret kırılınca zamanı durdur." · Meydan "Tek nefeste iki kadeh; üçüncüsü yolunda."

**Hatıra eşyası:** emzikli kaplıca kupası. Bilgi adayları (genel bilgimden, **kaynakla doğrulanmadı**): Vřídlo'nun suyu 70 °C'nin üstünde ve metrelerce fışkırır; kolonadın mimarı Josef Zítek; Diana füniküleri 1912'den; Moser 1857'de kuruldu.

## 5. Riskler
1. **Çözücü maliyeti (en büyük risk).** Baloncuk her 0,35 sn'de dallanır, geniş boş hava durum sayısını büyütür. Hava boşluklarını tavanla daralt, her baloncuktan sonra bayrak koy, parçada en çok bir `ē` + bir saatli mekanik tut. En ağırı büyük ihtimalle meydan (kadeh ilerlemesi × baloncuk): salon şimdiki 11 sütundan geniş olmasın.
2. **Kule inişi (parça 3) ve son sahanlık (parça 6)** kanıtsız; ikisinde de "içinde kal, sonra kay" yolunu önce oynat.
3. **Aşağı tuşu kör nokta:** çözücü Aşağı basmaz ama insan basar. Buharlı her değişiklikten sonra Aşağı'ya dokunarak süzülmeyi elle dene. Meydan buharsız kuruldu; ekleme.
4. **Parça 4 bayrağı:** havuz seviyesi bayrakta saklanır. Bayrak ilk vananın solunda olsun; `verify-respawn` iki seviyeyi de denesin.
5. **Hatıra 2** su altında kalabilir: `verify-items` uzarsa kuru sahanlığa, 17. sütuna al.
6. **Parça 5** ilk perdede ölmeden öğretilemez gibi durur: ilk perdenin önünde baloncuk **zorunlu yolda** (yürüyen değer) ve tabela var; ikisini de kaldırma.
7. Düşman ve ok hiçbir denemede yoktu; ok baloncuğu patlatır.
8. `SOLVER_TIME` ≤ 140 ölçülmedi. Oynatılan doğru hatların toplamı ~65 sn, bağlantılar için pay var.

## 6. Motor notları (kod okuması; ayrıca oynatılmadı)
- `ē` `ù` havuzunun içine yazılınca kuru delik kalır (`duzenek.ts:142`, listede `ē` yok). Örnek: `ùùēùù`.
- Baloncuktaki yolcu `1 2 3` ve `0` kapılarından etkilenmez; bilerekse karta yazılmalı.
- Yükselen baloncuk `^`'e alttan zararsız girer (diken yalnız aşağı inerken sayılır); ipucu kartı "dikene değerse patlar" diyor.
