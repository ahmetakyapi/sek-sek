# Guanajuato bölüm tasarımı (ana mekanik: boya `ą ę į ų`, renkli taşlar `Ą Ę Į ŏ ĝ ů`)

Kurucuya: taslakların tam hâli `docs/devir/tasarim/guanajuato/cekirdek.mjs` içindedir (`node cekirdek.mjs p1,p2,…` 24 satırlık haritayı basar); aşağıdaki kesitler onun
çıktısıdır. Elle oynayan bot `docs/devir/tasarim/guanajuato/bot.ts`, bacak bacak çözücü `docs/devir/tasarim/guanajuato/coz.ts`. Parçalar soldan sağa eklenir, zemin 20-23. satır, yürünen satır 19.

## 1. His ve tempo

**His:** Her kap bir söz verir, her taş o sözü sorar: yolcu boyayı toplamayı değil, ne zaman ve neyi ALMAMASI gerektiğini öğrenir, çözünce şehirden aşağı renkli bir su gibi akar.

Boyanın tek kuralı bütün şehri kurar: **rengi tutan taş senin için yoktur; kapıysa geçersin, zeminse düşersin.**

| Parça | Tempo | Soru |
|---|---|---|
| 1 Positos | öğren | Renk neyi açar, neyi ayağının altından alır? |
| 2 Callejón del Beso | düşün, süzül | Nerede büyürsen orada düşersin: hangi evin damına? |
| 3 Calle Subterránea | düşün, geri dön, ak | Çeşme düşman mı, dost mu: hangi geçişte dokun, hangisinde atla? |
| 4 La Valenciana | ters köşe, tırman | Hepsini açan renk yok; hiçbir şeyi açmayan renk ne işe yarar? |
| 5 Universidad | ritim, nefes | Hangi duvara değersin? |
| 6 El Pípila fünikuleri | ak, bırak | Kabinin hangi ucunda durursun? |
| Meydan: Teatro Juárez | sahne | Aynı sahneye iki kez çık: önce düşmek için boyan, sonra düşmemek için |

Çözüm bilinince toplam (bot, tam oyuncu): 13,8 + 10,0 + ~12 + 14,3 + 5,8 + 7,0 + 15,1 = **~78 sn**; çözücünün ilk bulduğu yol toplamı ~127 sn (P2 tek başına 38,7).
Altın sınırı 140'tır ve `solver-time` da ilk yolu ölçer: pay azdır: P2’nin ilk yolu kısaltılmalı (6. bölüm).

**Renk körü:** kaplar ve taşlar motorda simgelidir; tabelalar rengi adıyla söyler.

## 2 ve 3. Parçalar

### 1. Casa Diego Rivera, Positos Sokağı (54 sütun) · öğren
- **Eş mekanik:** iki kat zemin (boyalı döşeme + alttaki mahzen). Baca merdiven boşluğu.
- **İlk görülen:** kırmızı kap, hemen ardında aynı renkte duvar ve onun ardında aynı renkte DÖŞEME. Tuhaflık: kapı da yer de aynı kırmızı.
- **Çözüm:** kırmızıyı al, duvardan geç, döşemeden mahzene düş, sarı kaba değ (turuncu), basamaktan çık, turuncu kapı. Merdiven boşluğunda baca, üst katta sarının ÜSTÜNDEN atla, maviyi al, mavi kapı.
- **Yanlış deneme:** üst katta koşan sarıyı da alır, yeşil olur, mavi kapı açılmaz; üç adım geride çeşme var (bot: +2 sn). Döşemeden kaçıp kırmızı kalan turuncu kapıda durur, döner, düşer. Ölüm yok.
- **Akan hat:** koş, düş, koş, çık, bacadan üç sekiş, tek zıplayış, kapı.
- **Hatıra 1** (20,15): döşemenin üstünde. Turuncu olunca döşeme artık taşır: dönüp üstünden alınır ("artık düşmüyorsun" ânı). Kırmızıyken kenardan uzun zıplayan da alabilir; kilit değil, ödül.
```
 0             ĄĄ                ######################
 1             ĄĄ                ######################
 2             ĄĄ                ######################
 3             ĄĄ                ######################
 4             ĄĄ                ######################
 5             ĄĄ                ######################
 6             ĄĄ                ######################
 7             ĄĄ                ######################
 8             ĄĄ                ######################
 9             ĄĄ                ######################
10             ĄĄ                ##              ĮĮ####
11             ĄĄ                ##              ĮĮ####
12             ĄĄ                ##              ĮĮ
13             ĄĄ                ##     ų   ę  į ĮĮ  ų
14             ĄĄ                ##   #################
15             ĄĄ      C         ##   #################
16             ĄĄ                ##   #################
17             ĄĄ                ##   #################
18             ĄĄ                ŏŏ   #################
19  F ?  n  ą  ĄĄ                ŏŏ   #################
20 #################ĄĄĄĄĄĄ   ############################
21 #################         ############################
22 #################    ę   #############################
23 ######################################################
```

### 2. Callejón del Beso (55 sütun) · düşün, süzül
- **Eş mekanik:** `ò ó Ó` + plaka `_ [`. Sokağın üstüne gerili kâğıt süsleri (yaprak köprü) yalnız küçüğü taşır; fare deliği yalnız küçüğü geçirir; plakaya yalnız büyük basar. Karşılıklı iki balkon 68 cm: şehrin gerçek dar yeri.
- **İlk görülen:** süslerin altında iki dam: turuncu dam, duvarın ardında yeşil dam. Süslerin üstünde iki boy kapısı.
- **Çözüm:** balkonda küçül, sarıyı al, basamaktan zıplayıp kırmızının üstünden geç, ilk boy kapısının (28,8) da üstünden atla, sarı perde (33) ve fare deliği, ikinci kapıda (38,8) büyü: süs taşımaz, yeşil dama düşersin (sarı onu katı bulur), damdaki maviyi alınca dam boşalır, plakanın üstüne inersin.
- **Yanlış deneme:** kırmızıyı da alan turuncu olur; ilk kapıda büyüyünce turuncu damın içinden geçip Hatıra 2'nin yanına düşer (yanlış yol ödüllüdür), turuncu kapıdan sokağa çıkar, çeşmeden geçip bacaya döner (~8 sn). Yalnız sarıyla erken büyüyen damda durur, sola atlayıp aynı yere döner.
- **Akan hat:** zıp, zıp, zıp, delik, büyü, düş, düş, kapı (bayraktan sonra ~5,5 sn).
- **Hatıra 2** (26,19), turuncu evin avlusu.
- **Bayrak** `###` basamağının üstünde (19,7): renk ve boyu saklar, aramayı ikiye böler.
```
 0      ##     ###                  Ę##        ######
 1      ##     ###                  Ę##        ######
 2      ##     ###                  Ę##        ######
 3      ##     ###                  Ę##        ######
 4      ##     ###                  Ę##        ######
 5      ##     ###                  Ę##        ######
 6      ##      ò                   Ę##        ######
 7      ##      ò     F             Ę##        ######
 8      ##      ò  ę ### ą     ò    Ęóó  ò     ######
 9      ##   ####ÓÓÓÓÓÓÓÓÓÓÓÓÓÓÓÓÓÓÓÓ##ÓÓÓÓÓÓÓÓ######
10      ##   ##                      ##        ######
11      ##   ##                      ##        ######
12      ##   ##                      ##        ######
13      ##   ##                      ##        ######
14      ##   ##                      ##      į ######
15      ##   ##         #ŏŏŏŏŏŏŏŏŏŏŏŏ##ĝĝĝĝĝĝĝĝ######
16      ##   ##         #            ##        ######
17      ##   ##         #            ##        ######
18                      ŏ            ##        [[
19    ?    ų            ŏ    C       ##       _[[ ų
20 #######################################################
21 #######################################################
22 #######################################################
23 #######################################################
```

### 3. Calle Subterránea (66 sütun) · düşün, geri dön, ak
- **Eş mekanik:** ışınlanma kapısı `1` (tünelin ağızları). İki yarı arasında kaya vardır; kapıdan hangi renkle çıktığın hangi odaya vardığını söyler.
- **İlk görülen:** sarı kapı, mavi kap, çeşme, tünel ağzı aynı düzlükte; ağzın öbür yanında ilk ayak basılan yer mavi kapak, ardında yeşil kapı ve hatıra.
- **Çözüm (ileri):** sarıyı al, sarı kapı, (mavi üstüne gelince yeşilsin) çeşmede yıkan, GERİ dön maviyi temiz al, çeşmenin üstünden atla, kapı, mavi kapaktan alt tünele düş, iki tokmağın altından geç.
- **Yanlış deneme:** düz koşan yıkanmış varır: hiçbir şey açılmaz, kapı geri götürür. Yeşil varan kapakta yürür, yeşil kapıyı açar, **Hatıra 3**'ü alır; aynı kapıdan döner, yıkanır ve mavi olur. Aynı çeşme bir geçişte düşman, öbüründe dosttur.
- **Zamanlama eki (denenmedi):** hatıra odasının sağ duvarına (51,13) `<`. Ok kendi rengindeki duvardan geçer: yeşil kapıyı açan, oku da üstüne salar; koridor 4 karo yüksek, üstünden atlanır. Ok hattı 38. sütunda biter (kapının önü): bayrak, tabela, kişi koyma.
```
 0      #######################################################
 1      #######################################################
 2      #######################################################
 3      #######################################################
 4      #######################################################
 5      #######################################################
 6      #######################################################
 7      #######################################################
 8      #######################################################
 9      #######################################################
10      ##             ĘĘ            ###         ĝĝ   #########
11      ##             ĘĘ            ###         ĝĝ   #########
12      ##             ĘĘ            ###         ĝĝ   #########
13      ##     ų    ę  ĘĘ   į   ų  1 ### 1       ĝĝ C #########
14      ##   ###############################ĮĮĮĮ###############
15      ##   ##############################         Y    Y    #
16      ##   ##############################                   #
17      ##   ##############################                   #
18           ##############################
19  F ?      ##############################
20 ############################################################
21 ############################################################
22 ############################################################
23 ############################################################
```

(60. sütundan sonrası: `ų` (60,19), 2 karo yüksek çıkış, düz zemin.)

### 4. La Valenciana, Boca del Infierno kuyusu (82 sütun) · ters köşe, tırman
- **Eş mekanik:** anahtar `K`, sandık `5`, gizli köprü `66`.
- **İlk görülen:** kuyunun üstünde kırmızı, turuncu, mor basamaklar; hemen önünde zeminde aynı üç taştan küçük bir **örnek sıra** (32-34,14). Örnek sıra, rengini tutan taşın seni yuttuğunu dikensiz gösterir.
- **Çözüm:** girişte zorunlu kırmızı; tavandaki kırmızı tabanlı bölmeye alttan zıpla, anahtarı al (yalnız SAF kırmızı girer). Sarıyı ve maviyi de al: çamur. Sandığı aç, köprü taşı belirir, üç basamağın üçü de çamuru taşır. Üç parçadır "yanlış" olan renk tek doğru renktir.
- **Yanlış deneme:** kırmızı ilk basamaktan, turuncu ikinciden, mor üçüncüden düşer; bayrak (17,13) hemen geride ve rengi kırmızı saklar, anahtar ve sandık kalır. Anahtarı almadan karışan, merdiven bacasından inip çeşmeden geçer (dönüş yolu açık).
- **Akan hat:** baca, tavana tek zıplayış, iki kap, sandık, beş eşit zıplayış.
- **Gizli pul `$`:** taslakta (23,9)'daki `C` yerine `$`. Bölme mor tabanlı: çamur olmadan ÖNCE mor ol (sarının üstünden atla, maviyi al, dön). Bot tam ve zayıf aldı. Kişi üstü kapalı söyler: "Madenci dolabı mor severdi."
- **Çıkış inişi:** 67-81 arası düz kaldı (21 sütun): çatlak taşlı maden iskelesi `X` (2 karo derin sığ çukur, dikensiz; 4 `X`) koy.
```
 0 ############################################################
 1 ############################################################
 2 ############################################################
 3 ######      #######                                      ###
 4 ######      #######                                      ###
 5 ######      #######                                      ###
 6 ######      #######                                      ###
 7 ######      #######
 8 ######      #  #  #                                        ų
 9 ######      # K#C #                                 ########
10 ######      #ĄĄ#ůů#                            ůů   ########
11 ######                į                   ŏŏ            ####
12 ######                               ĄĄ                 ####
13 ######    F         ę   5       66                      ####
14 ######   ################Ąŏů#                           ####
15 ######   ####################                           ####
16 ######   ####################                           ####
17 ######   ####################                           ####
18    ą     ####################^^^^^^^^^^^^^^^^^^^^^^^^^^^####
19    ą     ###################################################
20 ############################################################
21 ############################################################
22 ############################################################
23 ############################################################
```

### 5. Universidad, 113 basamak (30 sütun) · ritim, nefes
- **Eş mekanik:** baca sekmesi. Kaplar bacanın iki duvarında, kapak bacanın ağzında boyalı.
- **İlk görülen:** birinci bacada solda sarı, sağda kırmızı, üstte kırmızı kapak; ikincide solda sarı, sağda mavi, üstte yeşil kapak.
- **Çözüm:** 1. baca: sağ duvara yaslan, tam yukarı zıpla (kırmızı), TEPEDE sek; sarının üstünden geçersin. 2. baca tersini ister: her sekişte bir duvar, iki kap da senin olsun.
- **Yanlış deneme:** erken seken sarıya da değer, turuncu olur, kapağa çarpar, dibe iner; dipteki çeşme temizler (her iki bacada da). 1-2 sn.
- **Akan hat:** iki baca tek nefeste ~6 sn; şehrin en kısa, en ritmik parçası.
- Duvarı solda kapalı sanma: sol duvar 17. satırda biter (giriş), bu yüzden doğru kap **sağdadır**. Ters kurulan ilk taslakta oyuncu girişten dışarı kaçıyordu.
```
 0      ##       ##      ####
 1      ##       ##      ####
 2      ##       ##      ####
 3      ##       ##
 4      ##       ##        ų
 5      ##       ##ĝĝĝ########
 6      ##       ##   ###########
 7      ##       ##ę  ###########
 8      ##       ##   ###########
 9      ##       ##ę į###########
10      ##       ##   ###########
11      ##            ###########
12      ##          ų ###########
13      ##ĄĄĄ####################
14      ##   ####################
15      ##   ####################
16      ##ę ą####################
17      ##   ####################
18           ####################
19  F ?    ų ####################
20 ##############################
21 ##############################
22 ##############################
23 ##############################
```

### 6. El Pípila fünikuleri (36 sütun) · ak, bırak
- **Eş mekanik:** `ÇÇÇ` + `İ`, sağ-aşağı 14 adım. Perdeler tepeden dibe; kabin perdeden geçer, yolcu ancak rengi tutuyorsa.
- **İlk görülen:** rayın iki yanında çapraz dizili kaplar, iki perde. Raydan 0 kayık kap yalnız kabinin **sol yarısındakine**, 4 kayık kap yalnız **sağ yarısındakine** değer (ölçü: kabin ev karosu (6,5) iken kap `px-py=0` sol, `px-py=4` sağ).
- **Çözüm:** solda dur (kırmızı) → kırmızı perde → sağa geç (yıkan) → sola dön (mavi) → mavi perde → meydan.
- **Yanlış deneme:** perde yolcuyu kabinden iter, aşağısı diken; bayrak istasyonda, kabin evinde: yeniden deneme ~4 sn. Kabine binmeden önce bütün hat ekranda okunur.
- **Akan hat:** 3,5 sn'lik iniş, üç adım.
- Pul ve hatıra koyma: yolculuk zaten dolu.
```
 0             Ą      Į      #####
 1             Ą      Į      #####
 2             Ą      Į      #####
 3             Ą      Į      #####
 4             Ą      Į      #####
 5  F ?  ÇÇÇ   Ą      Į      #####
 6 ######    ę Ą      Į      #####
 7 ######      Ą      Į      #####
 8 ######      Ą      Į      #####
 9 ######   ą  Ą      Į      #####
10 ######      Ą      Į      #####
11 ######      Ą  ų   Į      #####
12 ######      Ą      Į      #####
13 ######      Ą    ę Į      #####
14 ######      Ą į    Į      #####
15 ######      Ą      Į      #####
16 ######      Ą      Į      #####
17 ######      Ą    į Į      #####
18 ######      Ą      Į
19 ######      Ą      Įİ       ų
20 ######      Ą      Į################
21 ######      Ą      Į################
22 ######^^^^^^^^^^^^^^################
23 ####################################
```

### Ölçütler (Çok Zor)
| | Taslakta | Hedef |
|---|---|---|
| Baca | P1 1, P2 1, P3 1, P4 1, P5 2 = 6; meydan 1 | ≥ 6 |
| Zamanlama karosu | P2 33 (`Ó [ _`), P3 2 (`Y`), P6 3 (`Ç`) = 38; + P3 `<` 1 + P4 `X` 4 = **43** | ≥ 40 |
| Tür | `Ó [ _ Y Ç` + `< X` = **7** | ≥ 7 |
| Düz yol | en uzun 21 (P4 inişi, `X` iskele ile kırılır), öbürleri ≤ 13; parça ek yerlerini `city-check` ile yeniden ölç | ≤ 16 |
| Hatıra / pul | `C` P1, P2, P3; `$` P4 | 3 / 1 |
| Bayrak | P1 1, P2 19, P3 1, P4 1 ve 17, P5 1, P6 1 (parça içi sütun): en uzun ara 72 | 12-75 |

Baca, `<` ve `X` sayıları tam sınırdadır; birini çıkaran yerine bir tane koysun. `{ }` hiç yok.

## 4. Meydan yolu: Teatro Juárez (46 sütun)
Sahnede üç kapak yan yana: **mor, yeşil, turuncu**. Kırmızı sahnenin üstünde, sarı havada asılı, mavi ile çeşme sahnenin ALTINDA.
Çıkış yeşil kapı; yeşil için mavi gerek, mavi aşağıda. Kapağın biri seni aşağı indirmek içindir, biri seni yutmak için.

1. tur: bacadan sahneye, kırmızıya değ, sarıyı zıplayarak al (turuncu), turuncu kapaktan düş, yıkan, maviyi al, mavi perde, baca.
2. tur: mavisin; kırmızının **üstünden atla** (değersen mor olur, mor kapak yutar), sarıyı koşarak zıplarken al ve yeşil kapağın ötesine in (artık o seni yutar), turuncu kapağın üstünden yürü, yeşil kapı.

İki turda aynı yer, kaplara verilen cevap ters. Diken yok; her yanlış aşağıdaki çeşmeye ya da baca dibine iner. Çamur olan hiçbir kapaktan düşmez: soldan bacaya iner, girişteki çeşmeye yürür.
**Nazar `!`** (4,11): bacanın sol üstünde kırmızı pencere, ardında niş. İlk turda kırmızıyı alır almaz geri dön, bacanın üstünden atla; sarıyı alan artık giremez. Bot tam ve zayıf aldı, geri çıktı. Kişi: "Locanın perdesi kırmızıdır; sahneye çıkmadan arkana bak."
Bayrak (24,19) sahne altında: iki turu ayırır. Boss bayrağı ve tabelası arenadan önce, 38-41. sütunda; `F`ler arası ≥ 12.
```
 0         ##                       ĝĝ
 1         ##                       ĝĝ
 2         ##                       ĝĝ
 3         ##                       ĝĝ
 4         ##                       ĝĝ
 5         ##                       ĝĝ
 6         ##                       ĝĝ
 7   ########                       ĝĝ
 8   #     ##                       ĝĝ
 9   #     ##               ę       ĝĝ
10   #     ĄĄ                       ĝĝ
11   # !   ĄĄ         ą             ĝĝ
12   ########   ######ůůů##ĝĝĝ##ŏŏŏ###
13         ##   ##                  ##
14         ##   ##                  ##
15         ##   ##                  ##
16         ##   ##                  ##
17         ##   ##                  ##
18              ĮĮ                  ##
19  ?   ų       ĮĮ      į  F  ų     ##
20 ##############################################
21 ##############################################
22 ##############################################
23 ##############################################
```

**Boss:** `game/boss.ts` kaydı hazır, değişmez: Boyacı Kurbağa / The Painter Frog, can 4, `lunge` + `throw`, öfke `decoy`, hız 0,95, kademe 3. Arena kendiliğinden kurulur (22 karo düz). Kapı ardında renkli taş ya da kap koyma: yolcu arenaya yeşil girer, kural etkilenmez.
Tabela: "Boya fırlatır, sonra soluklanır: o an üstüne bas. Öfkelenince sahtesi çıkar; gerçeğini hareketinden ayır." (son cümleyi `decoy` kuralına göre doğrula.)

## 5. Çizer ve yazar için
| Parça | Zemin | Süs |
|---|---|---|
| 1 | pişmiş toprak karo, badanalı ev | şövale, fırça kavanozu, sardunya |
| 2 | dar taş sokak, sıvası renkli iki cephe | ferforje balkon, asma kilit, kâğıt süs (yaprak köprü papel picado olarak) |
| 3 | kesme taş kemer, ıslak nehir yatağı | sokak lambası, park etmiş küçük araba, oyma nehir kotu |
| 4 | maden kayası, gümüş damar, kalas | vagonet, makara, madenci kandili, uzakta San Cayetano cephesi |
| 5 | yeşilimsi kantera taşı, geniş basamak | mazgal, kitap yığını, afiş |
| 6 | yamaç toprağı, istasyon taşı | renkli evler, Pípila anıtı (tepede siluet) |
| Meydan | sahne tahtası, kırmızı kadife | sütun, ilham perisi heykeli, pirinç lamba |

Boyalı taş her parçada aynı görünmeli (kaplama değişse de); arka plandaki renkli evler taşlardan soluk olsun, yoksa ev kapı sanılır.

**Kişiler** (oyunda `grep -w` ile arandı, geçmiyor): Jacinta (Positos, çömlekçi; 3 hatırayı söyler) · Evaristo (Beso, balkon bekçisi) · Nacho (Valenciana, emekli madenci; pulu ima eder) · Chayo (Pípila, kabin görevlisi) · Tino (meydan, estudiantina çalgıcısı; nazarı ima eder).
Kullanma: Remedios, Lupe, Marisol, Amparo, Beto, Rosario (oyunda var).

**Tabelalar (TR / EN)**
1. "Rengi tutan taş senin için yoktur: kapıysa geçersin, yerse düşersin." / "A stone of your colour is not there for you: a door lets you in, a floor lets you down."
2. "Kâğıt süs yalnız küçüğü taşır. Hangi damın üstünde büyüyeceğini sen seç." / "Paper garlands hold only the small. Choose the roof you grow above."
3. "Çeşme bazen gerekir, bazen engeldir. Geri dönmek de yoldur." / "Sometimes you need the fountain, sometimes you jump it. Turning back is a way too."
4. "Örnek taşlara bas: hangi renk hepsinin üstünde durur?" / "Try the sample stones: which colour stands on them all?"
5. "Kabın üstünden sek: tepeye varınca bas." / "Hop over the jar: press at the very top."
6. "Yürürken değil, dururken boyanırsın: kabinin ucunu seç." / "Pick your end of the cabin: left and right meet different jars."

Bilgi önerileri (yazar doğrulasın): UNESCO 1988; Diego Rivera 1886'da burada doğdu; yeraltı sokağı eski nehir yatağında; Teatro Juárez 1903; Cervantino 1972'den beri; ad Purépecha dilinde kurbağalarla anılır (boss bağı). Mumya yok.
Hatıra: el boyaması mayólica kurbağa.

## Kanıt
| Çekirdek | Bot tam / zayıf (oynayış) | Bot 30 kaydırmalı deneme (tam, zayıf) | Çözücü tam / zayıf | Silme |
|---|---|---|---|---|
| P1 | 13,8 / 13,9 sn | 30, 30 | geçer 197 / 221 açılım | `ę` gerekli (512 açılımda tükendi) |
| P2 | 10,0 / 10,5 | 30, 30 | geçer 383+2507 / 352+8 | `ò`, `ę`: 1500 açılımda yol yok |
| P3 | tokmakta öldü / 12,3 | 0, 30 | geçer 204 / 144 | `1`, `į` gerekli (tükendi) |
| P4 | 14,3 / 15,4 | 30, 30 | geçer 817 / 600 | `5`, `į`: 1500 açılımda yol yok |
| P5 | 5,8 / 6,2 | 24, 24 | geçer 6 / 6 | `ę` gerekli (tükendi) |
| P6 | 7,0 / 7,3 | 30, 30 | geçer 142 / 341 | `Ç` gerekli (tükendi); `ų`: 1500'de yol yok |
| Meydan | 15,1 / 16,1 | 23, 24 | geçer 325+822 / 55+420 | `ę` gerekli (tükendi); `į` gerekli (tükendi) |

- "Tükendi": bütün durumlar bitti, kesin. "1500 açılımda yol yok": bütçe bitti, güçlü işaret ama kesin değil; kurucu `parca-lab --sil` ile (9000 bütçe) yinelesin.
- P3 botu saate bakmaz: tam hızla tam ikinci tokmağın altına geliyor; oyuncu bekler, çözücü geçiyor. Kurucu tokmağı 54 yerine 55-56'da da denesin ki duraksamadan akan bir an olsun.
- P5'in kalan 6 denemesi botun hedefinin duvarın içine kaymasından (betik kusuru). Meydanın 6-7 denemesi ikinci turda kırmızıya değip çamur olanlardır: gerçek oyuncu hatası, geri dönüşü var ama bot dönmeyi bilmez.
- Botun P5 çözücü zayıf koşusu son kap düzeninden bir önceki (kaplar bir satır aşağıda) taslaktır; son düzen tam çözücü ve botla geçti.
- **Denenmedi:** parçaların tek harita olarak birleşimi, P3 oku, P4 `X` inişi, ekran görüntüsü, `verify-all`.
- Laboratuvar 8 koşu kullandı; son üçü birden çok çekirdeği tek koşuda çözdü. Makine yoğundu (açılım başına ~0,05 sn işlemci).

## Motor ve araç kusurları (düzeltilmedi)
1. `game/harikaDraw.ts` `HUES` yalnız 1-6 tanır; üç boya birden alınınca `paintOf(7)` `undefined` döner (çalıştırılıp görüldü), `render.ts` atkı ve boya parçacığı `.light` okurken kare çöker (kod okunarak). En küçük örnek: düz zeminde `P ą  ę  į   E`, sağa koş. Çamur rengi ve üç biçimli simge gerekir.
2. `parca-lab` süre dolunca ara sonuç yazmaz: yoğun makinede "çözülemez" ile "yetişmedi" ayırt edilmiyor (iki koşu böyle gitti). Bacak başına açılım ve en uzak yer yazılmalı.
3. Yan yana kap ve çeşme (ör. `ąų`) arasında duran yolcu her karede `paint` + `wash` olayı üretir (ses ve parçacık yağmuru); P5 taslağında aynı 0,1 sn içinde görüldü.
4. Okunarak bulundu, denenmedi: ok sandığın içinden geçer (`updateTurrets` yalnız katı karoya bakar); tokmak `Y` boyalı zemini zemin saymaz.

## 6. Riskler
1. **Çamur çökmesi (yayın engeli):** aşağıdaki motor kusuru düzelmeden P4 ve meydan ekranda oynanamaz.
2. **Çözücü, P2:** tam oyuncuda ikinci bacak 2507 açılım (~110 sn işlemci). Turuncu damla sokak ve baca geri dönüşü durumu katlar. Kolaylık: iniş yerlerini genişlet (kırmızı ile boy kapısı arası 5 karo bu yüzden), `ų` (8,19) kalsın, plakanın olduğu odaya kap ekleme. İlk bacak bayrağın üstünden atlayabiliyor: `F`nin üstüne alçak tavan koymak ilk yolu kısaltır (denenmedi).
3. **Kestirme, P4:** `66` olmadan 35 → 44 arası 8 boş sütun ve 2 karo yukarı; çözücü aşamadı ama kural 9 der: basamakları bir karo sağa almak güvenlidir (o zaman 35-39 arası 4 boşluk olur; 36. sütuna zemin ekle, uçurumu ileri kaydır).
4. **Kestirme, genel:** boyalı duvarlar en üst satıra dek çıkmalı; P1'in kırmızı duvarı, P2'nin sarı perdesi, P6 perdeleri.
5. **Kapan, bayrak rengi:** her parça 2 karoluk geçitte zorunlu `ų` ile biter ki sonraki bayrak hep temiz saklasın. Çeşmeyi yüksek tavanlı yere taşıma: üstünden atlanır.
6. **Kap aralığı:** kap ile çeşme arası ≥ 2 sütun (ya da ≥ 3 satır); yakınsa her karede boya ve yıkanma olayı üretir. P5'te görüldü, kaplar bir satır yükseltildi.
7. **P2 plaka:** `_` tek yönlü duruma bağlı değil; kapının ardına bayrak P3'ün başındadır, plakaya iki kez basan için `verify-respawn` koş.
8. **Saklanan bitişler:** P3'te mavi düşen hatıraya dönemez (ileri yol açık, kapan değil). Tabela "yeşil oda" demeli.
9. P5 ikinci baca kapağı renkli taştır, `=` değildir; `baca-kapak` denetimi yine de bakılsın.
