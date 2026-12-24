# Harbin (`harbin`): bölüm planı

Taslak haritalar: `docs/devir/tasarim/harbin/harita/f1..f7.txt` (P4 = `q4.txt`, P5 = `q5.txt`), üreteci `docs/devir/tasarim/harbin/harita4.py`. 24 satır; bütün satır numaraları şehirdeki gerçek satır.

## 0. Kurmadan önce okunacak dört şey

1. **Motor kusuru (engelleyici).** Dolu bir yuvanın üstünden geçen buz bloğu orada takılıp kalıyor; P1 ve meydan bunun üstüne kurulu. `game/sim.ts` `updateCrates`: `ctx` / `below`,
   `slideIce` bloğu ilerletmeden ÖNCE hesaplanıyor, `onCrate` ise yeni `c.x` ile bakıyor; sütundan çıkılan karede blok "altı boş" sanılıp yuvaya geri çekiliyor.
   Düzeltme tek satır: `if (c.ice) slideIce(this, c, dt)` satırını `const ctx` satırının üstüne al. Kendi kopyamda (depo değil) denendi: P1 ve meydan baştan sona oynandı.
   En küçük örnek: `P  Ō   Ō  ^      E` (zemin satırında 1 karoluk `^` yuva): önce öndekini, sonra arkadakini vur; arkadaki yuvanın üstünde kalır.
2. **Çözücü yerde dash atamıyor (engelleyici).** `scripts/solver.ts` `macros`: her dash'in önünde en az 0,06 sn'lik zıplama var. 1 karoluk bloğa ancak alçalırken çarpıyor. Ölçü (135 hazır hamleden kaçı vurur):
   tavan 2 karo → hiç · tavan 3+ ve koşu payı 1-3 karo → hiç · 4 karo → 2 · 5 karo → 1 · 6 karo → 1. Öneri: yalnız `Ō` olan haritada `jump: 0, dashAt: 0.12` hamlesi (iki yön) eklensin; öteki şehirlerin araması değişmez.
   Eklenmezse her vuruş yerinde **vuruş yanında 4-5 boş karo ve 3+ karo tavan** şart. Aşağıdaki f taslakları 4 karoyu bırakır.
3. **Ada ölçüsü.** Bütün finişler aynı kapıyı kullanır: `4 diken + blok + 6 diken`, oda 5 karo yüksek (P3: 4). Ölçülen: adadan durarak zıpla + dash 7 karo (zayıf 7; 4 yüksek odada da), bloksuz delikten düşüp dash en çok 5,
   odanın sol duvarından seke seke en çok 9 (4 yüksek odada 8). Toplam 11 karo ve soldan duvar: blok olmadan geçilmez. Çözücünün hazır hamleleri 6 dikeni aşıyor (oda 5: tam 7, zayıf 3 hamle).
   **Adaya giden odaya koşu payı olan güvenli zemin koyma:** ilk P2 taslağında vardı, blok silinince de geçildi (7 diken koşarak aşılıyor).
4. **`ō` dokununca kurar.** Yolun üstünde durursa her geçişte bulmacayı bozar (f6'nın ilk hâlinde oldu). Hep bir zıplama kenarda, ama takılınan yerden erişilir.

## 1. His ve tempo

**His:** Buzdan bir bilardo masası: önce masayı okursun, tek vuruşta koca blok ıslık gibi kayıp yerine oturur, sen de ardından durmadan üstünden akarsın.

| | yer | tempo | soru | eş |
|---|---|---|---|---|
| 1 | Songhua, buz kesicileri | öğren | hangisi önce? | blok + blok |
| 2 | Zhongyang Caddesi | ak, ters dön | düz yol neden yanlış? | `X` |
| 3 | Ayasofya, çan terazisi | şaşır | çukurdaki bloğu kim kaldırır? | `ë Ï` |
| 4 | Zhaolin Parkı, fenerler | dur, düşün | tek ışık, iki kapı: kapıyı kim tutar? | ışık `Ş Ñ Ü Ä` |
| 5 | Donmuş Songhua, yüzücüler | bekle, dal, vur | sana su, bloğa buz: ne zaman? | `Z` |
| 6 | Buz ve Kar Dünyası, dev kaydırak | koş! | zemini kim yıkıyor? | `X` (ters kullanım) |
| M | Buz Sarayı | düşün, zincir | hangi blok ne işe yarar? | `ë Ï` + üç blok |

Nefes: parça aralarındaki bacalar ve P3 sonrası park girişi. Havuzdan dört eş (tahterevalli, donan su, çatlak taş iki ayrı soruyla). Ritim bloğu ve saat dişlisi yok (biten üç şehir kullandı).

## 2-3. Parçalar

### P1. Songhua Nehri: buz kesicileri (48 sütun)
- **Soru:** Blok nerede durur, nerede düşer; iki bloktan hangisi önce?
- **İlk ipucu:** iki parlak blok, ileride tam blok boyunda bir yuva. Nehirden buz kesenlerin kanalı.
- **Yanlış:** doğal ilk hamle arkadaki bloğa (8) vurmak; öndekine (14) yapışır, ikisi de vurulmaz. Ölüm yok; `ō` rafı (4,11) iki karo solda. Oynandı: raf bloğu geri kurdu.
- **Doğru:** arkadakinin üstünden atla → öndekini vur, yuvayı doldurur → geri dön, arkadakini vur: birincinin **üstünden** kayıp delikten düşer, dikenin üstünde ada olur → son duvara dayan, düş, zıpla + dash.
- **Akan hat:** iki vuruş arası 3 sn, sonra koş-düş-zıpla-dash-baca kesintisiz.
- **Muhtaçlık:** ikinci blok birincisiz yuvada kalır; ada olmadan 11 diken geçilmez.
- **Çıkış:** 3 geniş, 11 satırlık baca (41-43), üst iki satırında karşılıklı değil kaydırılmış `>` `<`. Düşman: çıkış zemininde bir `e` (35 civarı).
```
     0         1         2         3         4       
     012345678901234567890123456789012345678901234567
  0                           ################
  1                           ################
  2                           ################
  3                           ################
  4                           ################
  5                           ################
  6                           ################
  7                           ################
  8                           ################     E
  9                           ################   ####
 10                           ################   ####
 11      ō                    ################   ####
 12      =                    ################   ####
 13   P      Ō     Ō          ################   ####
 14  #################^###### ################   ####
 15  ######################## ################   ####
 16  ####################                        ####
 17  ####################                        ####
 18  ####################                        ####
 19  ####################                        ####
 20  ####################                        ####
 21  ####################^^^^^^^^^^^#################
 22  ################################################
 23  ################################################
```

### P2. Zhongyang (Merkez) Caddesi: kırılan taş yol (40 sütun)
- **Soru (cevap ters):** Yol sağa gidiyor ama sağ çıkmaz. Bloğu geriye, geldiğin köprüye vurmak neye yarar?
- **İlk ipucu:** ekmek taşı biçimli çatlak parke; karşıda göğe dek duvar; bankın altından ışık alan ikinci yol; blok duvara değil köprüye bakıyor.
- **Muhtaçlık:** köprü sağlamken blok üstünden kayıp sola kaçar. Sen geçtiğin için köprü yıkılır; açılan son sütuna (16) blok düşer. Kendi yıkımın bloğun durağıdır.
- **Doğru:** köprüyü koşarak geç (taşa bas; üstünden atlarsan yıkılmaz) → bloğun üstünden atla, dön, sola dash → blok 16'da düşer, dikenleri örter → kenardan bloğa in → sağa zıpla + dash, bankın altından çık.
- **Pencere:** taş basıştan 0,42 sn sonra kırılır, 2,6 sn sonra döner. Oynandı: blok basıştan ~1,2 sn sonra yola çıktı, pay ~1,3 sn.
- **Güzel yan:** geç kalan oyuncu için taş geri gelir; 16. taşın üstünde **dur**, taş kırılır, seni dümdüz adanın üstüne indirir. Tabela bunu söylesin.
- **Yanlış:** erken vuruş (köprü sağlam) bloğu sola kaçırır; geç vuruş da. `ō` çıkmaz duvarın rafında (24,7). Çukura düşen ölür, bayrak 8 karo geride.
- **Hatıra C1:** köprünün ortasının üstünde (14,7): kırılmadan taştan zıplanır. **Pul `$`:** çıkmaz duvarın içinde, rafın hizasında 2 yüksek `%` cep (25-27, satır 7-8); tabanı banktan bir karo yukarıda, blok giremez.
- Çıkış tünelinde bir `e`; baca 11 satır.
```
     0         1         2         3         
     0123456789012345678901234567890123456789
  5                           ###############
  6                           ###############
  7                          ō###############
  8                         ==###############
  9      P               Ō    ###############
 10  ############XXXXX#######################
 11  ############     #######################
 12  ############
 13  ############
 14  ############
 15  ############
 16  ############                        E
 17  ############^^^^^^^^^^^#################
 18  ########################################
```

### P3. Ayasofya: çan terazisi (48 sütun)
- **Soru:** Vuracağın blok zeminin içinde gömülü. Onu yukarı kim kaldırır?
- **İlk ipucu:** alttaki yolda üstü zeminle bir, çevresi tahta bir blok (21) ve galeride kuyunun ağzına bakan ikinci blok.
- **Muhtaçlık:** galerideki blok kuyudan sol kefeye düşer, sağ yarı kalkar, gömülü blok yola çıkar ve **kalkık kalır** (ağırlık orada). Oyuncunun kendisi atlarsa blok yalnız ~0,6 sn kalkar, geri iner: "beni değil, ağır bir şeyi istiyor".
- **Doğru:** galeride sağa vur → 0,6 sn sonra çan sesi, tahta yatar → kuyudan bloğun üstüne in → dayanağın üstünden atla → yükselen bloğu vur → delikten düşüp ada olur → ardından in, zıpla + dash → zemin → baca.
- **Yanlış:** önce kendin atla: fırlarsın, blok geri iner; 1 geniş kuyudan sekerek çıkılır, ölüm yok. Kuyunun sağındaki duvar göğe dek: koşan oyuncu kuyuyu atlamaz, düşer.
- **Dikkat:** gömülü bloğu bir satır **yukarı** yaz (satır 13): tahta başta alçaktır, blok 0,2 sn'de oturur; `ō` iki hâlde de doğru kurar.
- **Hatıra C2:** kuyunun içinde (13,11), inerken alınır. Çıkış bacası (40-42) düz zeminden başlar. İki kapalı oda, düşman yok.
```
     0         1         2         3         4       
     012345678901234567890123456789012345678901234567
  5                ##########################
  6        ō       ##########################
  7        =       ##########################      E
  8    P      Ō    ##########################   #####
  9  ############# ##########################   #####
 10  ############# ##########################   #####
 11  ############# ###             ##########   #####
 12  #############                 ##########   #####
 13  #############        Ō        ##########   #####
 14  #############    #    ####### ##########   #####
 15  #############ëëëëÏëëëë####### ##########   #####
 16  #########################                  #####
 17  #########################                  #####
 18  #########################                  #####
 19  #########################                  #####
 20  #########################^^^^^^^^^^^############
 21  ################################################
```

### P4. Zhaolin Parkı: buz fenerleri (32 sütun)
- **Soru:** Tek ışık ya birinci ya ikinci kapıyı açar. İkisi birden nasıl açık kalır?
- **İlk ipucu:** lambadan çıkan ışın aynadan yer altına iner, uzaktaki kapı açık, yakındaki kapalı. Yakın kapının eşiğinde tam blok boyunda bir çentik.
- **Muhtaçlık:** kapı, karesinde bir şey varken kapanmaz. Blok çentiğe oturunca kapının dibini kama gibi tutar.
- **Doğru:** aynaya bas (ışın yukarı, 1. kapı açılır) → bloğu vur, eşikteki çentiğe düşer, zeminle bir olur → aynaya yeniden bas (2. kapı açılır, 1. kapı bloktan ötürü açık kalır) → ikisinin içinden koş.
- **Yanlış:** kapı kapalıyken vurulan blok kapıya dayanır; aynaya basınca kapı açılır, yeniden vur (vuruş payı 5 karo kalır). Kapan yok; `ō` taslakta çizili değil, (2,9) hizasında bir rafa konacak.
- Koridorda bir `f`; ışığı ve bloğu kesmez. Sonra nefes bacası: her satır `#û   Û#`, 6 satır, dibi güvenli zemin.
```
     0         1         2         3 
     01234567890123456789012345678901
  6                #        #
  7                #        #
  8         Ü      #        #
  9                Ä        Ä
 10                Ä        Ä
 11   P  Ş  Ñ  Ō   Ä        Ä    E
 12  ####### ######Ä#################
 13  ####### ########################
 14  #######Ñ               Ü########
 15  ################################
```

### P5. Donmuş Songhua: kış yüzücüleri (40 sütun)
- **Soru:** Aynı suyun sana sıvı, bloğa buz hâli lazım. Hangi an?
- **İlk ipucu:** 2,4 sn'de bir donup çözülen havuz; altından geçilen buz duvarı; karşıda uzun ikinci havuz ve kara su.
- **Muhtaçlık:** `Z` hep su olsa blok ikinci havuza gömülür, hep buz olsa sen birinci duvarın altından geçemezsin. Kara suda blok yüzer: diken değil sal.
- **Doğru:** su çözülünce dal, duvarın altından geç, karşı kıyıya tırman (~2 sn) → donmayı bekle → buz tutar tutmaz vur → blok buz üstünden kayar, delikten kara suya düşer, yüzer → sen de çözülmeden buzdan koş → sala in, zıpla + dash.
- **Yanlış:** suya vurulan blok havuzda yüzer kalır, `ō` duvarın yanındaki tahtada (7,4). Buz üstünde oyalanan suya düşer, yüzüp çıkar.
- **Bayrak bir tane fazla:** ilk havuzun ardına, bloktan önce (9. sütun). Dalış ile vuruş ayrı ayrı çözülür; çözücü için gerekli (bkz. riskler).
- Çıkışta bir `f` (buz üstünde dolaşan). Çıkış bacası 9 satır.
```
     0         1         2         3         
     0123456789012345678901234567890123456789
  3        #               ##################
  4        #ō              ##################
  5        #=              ##################
  6   P    #    Ō          ##################
  7  ####ZZ#ZZ#####ZZZZ### ##################
  8  ####WWWWW#####WWWW### ##################
  9  ####WWWWW#########
 10  ##################
 11  ##################
 12  ##################
 13  ##################                  E
 14  ##################~~~~~~~~~~############
 15  ##################~~~~~~~~~~############
 16  ########################################
```

### P6. Buz ve Kar Dünyası: dev kaydırak (36 sütun)
- **Soru:** P2'de köprüyü bilerek yıktın. Burada aynı taş bloğa yol, sana borç: önce kim geçmeli?
- **İlk ipucu:** S biçiminde iki kat çatlak buz, katın başında tek blok, en dipte dikenli oda.
- **Doğru:** sağa vur, ardından koş (taşlar arkandan dökülür) → blok alt kata düşer, sen yanına → **sola** vur, yine peşinden koş → blok soldaki delikten dikene, sen üstüne → sağa zıpla + dash.
- **Yanlış:** önce sen koşarsan taşlar yok olur, blok ilk boşlukta düşer; taşlar 2,6 sn'de döner, `ō` başta (3,1). Alt kattan düşen 2 yüksek ara boşluğa iner, yürüyüp çıkar.
- **Hatıra C3:** ara boşlukta (10,12): taşın altına bilerek düşen alır.
- Akış parçası: ilk vuruştan zemine ~9 sn, iki yön değişimi, hiç bekleme yok. Düşman çıkışta bir `e`.
- **Yedek (çözücü sola gitmekte direnirse):** hep sağa inen iki basamaklı kaskat, `docs/devir/tasarim/harbin/harita/q6c.txt`; ikinci katta vuruş cebini 5 karoya aç.
```
     0         1         2         3     
     012345678901234567890123456789012345
  0  #                    ###############
  1  #  ō                 ###############
  2  #                    ###############
  3  #                    ###############
  4  #P    Ō              ###############
  5  ########XXXXXXXX     ###############
  6  ######               ###############
  7  ######               ###############
  8  ######               ###############
  9  ######               ###############
 10  ###### XXXXXXX######################
 11  ######        ######################
 12  ######        ######################
 13  ###### #############################
 14  ##
 15  ##
 16  ##
 17  ##
 18  ##                              E
 19  ##^^^^^^^^^^^#######################
 20  ####################################
```

### Bağlantılar, bayraklar, sayılar
- Yükseklik zinciri: P1 zemin 14 → baca → P2 bank 10 → tünel 17 → baca → P3 galeri 9 → oda 20 → baca → 8 → P4 zemin 12 → nefes bacası → P5 kıyı 7 → 14 → baca → P6 kat 5 → oda 19 → kapı `@`.
- Bacalar 6: P1, P2, P3, P4 (nefes), P5 çıkışları + P3 kuyusu (1 geniş, 6 satır). P3 kuyusu sayılmazsa P6 sonuna 5 satırlık bir baca ekle.
- Bayraklar: P1 başı, P2 sol kıyı, P3 galeri, P4 girişi, P5 sol kıyı, P5 9. sütun, P6 başı, kapı önü. Hepsi bulmacadan önce ve geri dönüşsüz inişten sonra. En az 12 karo aralık: P5'in iki bayrağı için sol kıyıyı 4 karo uzat.
- Zamanlama karosu (hesap, city-check koşulmadı): `X` 5 + 8 + 7 = 20, `Ō` 7, `Ï` 1, `û Û` 12, ok 6 = 46 (alt sınır 40). Tür: `X Ō Ï û Û > <` = 7, tam sınırda. Pay için P5 çıkış bacasına bir `N` (buz kesici asansörü) koy: 8 tür.
- Beş düşman: `e` P1, P2, P6 · `f` P4, P5. Blok yolunun dışında: blok düşmanın içinden geçiyor (motor bloğa ezmeyi öğrenirse P2'deki `e` blok yoluna alınır: mekanikle etkileşen düşman bu olur; bugün yok).

## 4. Meydan yolu: Buz Sarayı, üç blok (40 sütun + varış)

- **Soru:** Üç blok, üç iş: **ağırlık, yol, ada.** Hangisi hangisi?
- **İlk görülen:** yoldaki blok (16) ile önündeki çukurda duran bir blok (17). El doğrudan yoldakine gider: çukura düşer, ada olamaz. Cevap en uzaktaki, galerideki blokta.
- **Doğru:** (1) galerideki bloğu sağa vur, kuyudan sol kefeye düşer: **ağırlık**. (2) Çukurdaki blok bir karo yükselip zeminle bir olur: **yol**. (3) Yoldaki bloğu vur, yükselenin üstünden kayar, delikten dikene düşer: **ada**. (4) Peşinden in, zıpla + dash.
- **Kural cümlesi (tabela):** "Yükselen bloğa vurma, üstünden geçir."
- **Yanlış:** yoldakini önce vurursan çukura girer; `ō` (2,9) bacada, bütün salonu kurar. Motorda ikinci bir kusur: bu sırada galerideki blok da düşerse tahta yalnız alttakini kaldırıyor, iki blok aynı karede üst üste biniyor (`seeTip`); yığın birlikte kalkarsa yanlış sıra kendini onarır.
- **Nazar boncuğu `!`:** son odanın **sol** duvarında 2 yüksek `%` oyuk (15-18, satır 18-19). Herkes adadan sağa atlar; boncuk soldadır (3-4 diken, dash gerekmez). Oyuktan adaya dönüş aynı atlayış.
- Boss önü bayrağı arenanın kendi girişinde. Meydanda bayrak yok; ana yol değil bulmaca kısa (oynanan çözüm ~7 sn + tırmanış).
```
     0         1         2         3         
     0123456789012345678901234567890123456789
  0  #                       ################
  1  #                       ################
  2  #                       ################
  3  #                       ################
  4  #                       ################
  5  #                       ################
  6  #        Ō              ################
  7  #   #######             ################
  8  #   #######             ################
  9  # ō #######             ################
 10  #   #######             ################
 11  #   #######             ################
 12  #   #######     Ō       ################
 13  #   ####### #####Ō##### ################
 14  #   #######  #    ##### ################
 15  #   #######ëëÏëëëë#
 16  #   ###############
 17  #   ###############
 18  #   ###########   %
 19  #P  ########### ! %                  E
 20  ###################^^^^^^^^^^^##########
 21  ########################################
 22  ########################################
 23  ########################################
```

**Boss notu.** `game/boss.ts` kaydı hazır, dokunma: Buz Fenerli Sazan, 4 can, `lunge` + `rain`, öfkede `squeeze`, hız 0,95. Arena düz 22 karo. Tabela: "Sazan ışığını kısınca atılır; zıpla, yorulunca üstüne bas." Arena zemini kaygan olmasın (hamle `lunge` kaçış ister).

## 5. Çizer, kişi, tabela

| | kaplama | süs |
|---|---|---|
| P1 | kesilmiş nehir buzu, testere izi, altta koyu su | buz testeresi, kanca, kızak, istif bloklar |
| P2 | ekmek taşı biçimli granit parke, karlı derz | dökme demir lamba, Avrupa cepheleri, dondurma tezgâhı |
| P3 | koyu kırmızı tuğla, taş kemer | yeşil soğan kubbe (arkada), çan, güvercin |
| P4 | sıkışmış kar, renkli ışık geçiren buz tuğla | elma, balık, pagoda biçimli buz fenerleri |
| P5 | mavi-yeşil nehir buzu, çatlak damarı | havlu askısı, merdiven, termos |
| P6 | içinden ışıklı neon buz (mor, camgöbeği) | buz kale burçları, kaydırak korkuluğu |
| M | saydam saray buzu, ince altın hat | buz avize, taht, kar aslanı |

**Kişiler** (oyunda grep: 0 sonuç): Guo (usta, buz kesici, P1: hatıraların üç yeri) · Lihua (teyze, tanghulu satar, P2: "çıkmaz sokak aslında dönüş sokağıdır") · Qiang (genç, kış yüzücüsü, P5: pulu üstü kapalı) · Dongmei (amca yerine teyze ya da rehber görünümü, saray fenercisi, P6 sonu: üç blok).
**Tabelalar:** 1 "Yatay dash buzu kaydırır. Sıkıştıysa mavi taşa dokun." · 2 "Sağ çıkmaz. Kırdığın köprüye bak." · 3 "Çana ağırlık lazım, sana değil." · 4 "Kapı, içinde bir şey varken kapanmaz." · 5 "Sana su, buza buz." · 6 "Önce o kaysın, sonra sen koş."
**Hatıra:** minik buz feneri (içinde mum). Dost hayvan: sincap ya da tilki değil, **kar kazı** öner (düşmanla çakışmasın diye art.ts'ten bak).
**Bilgi önerileri (yazmadan önce doğrula):** Ayasofya 1907'de ahşap, bugünkü hâli 1932 · Zhongyang Caddesi ~1.450 m, granit parke 1924 · Zhaolin Parkı buz fenerleri 1963 · Buz ve Kar Dünyası 1999 · buz her aralıkta Songhua'dan kesilir.

## 6. Riskler

1. **0. bölümün 1. maddesi (takılan blok) düzelmeden P1 ve meydan geçilmez.** 2. madde (çözücünün dash'i) düzelmeden tur kanıtı güvenilmez ya da çok yavaş.
2. **P5 çözücüyü patlatıyor.** İki denemede süre doldu; havuzlardan yalnız ikincisi bırakılınca bile 6.200 açılım / 258 işlemci sn'de yol bulunamadı (tuş tuş geçiliyor). Yer dash'i hamlesi eklenince ilk iş bunu ölç; hâlâ 60 sn üstüyse 2. havuzu 4 → 3 sütuna, 1. havuzu tek sütunlara indir.
3. **P6 çözücüde geçmedi** (q6, q6b, q6c: ~900-1.260 açılım, yol yok); neden büyük olasılıkla vuruş payının 1-3 karo olması. f6'da pay 4 karo, f6 çözücüyle **denenmedi**.
4. **P3 çözücüde adaya vardı, çıkışa varamadı:** o taslakta bacanın dibi dikendi. f3'te oda güvenli zeminle biter; çözücüyle **denenmedi**.
5. **Kestirme denetimi eksik:** yalnız eski P2 için blok silme denendi, geçildi, taslak değişti. f taslaklarının hepsinde `--sil=Ō`; ayrıca P2 `--sil=X --yerine='#'`, P3 ve M `--sil=ëÏ --yerine='#'`, P5 `--sil=Z --yerine=W` kurucu tarafından koşulmalı.
6. **P1'in eski güvenli çukurlu hâlini kurma** (q1): 7 dikeni alttan koşarak aşma ihtimali denetlenmedi.
7. **Kapan:** `ō` her takılınan yerden erişilir mi elle gez. P5'te buz tutmuş ikinci havuzun dibinde kalan oyuncu en çok 2,4 sn bekler (nefes 6 sn).
8. **`Ï` ve ışık kapısı ölünce:** kapıyı tutan kama, ölünce ışın yeniden izlenene dek kapanır; bayrak P4'ün başında kalmalı, ortasına konmasın.
9. Ada bir karo geniş: gövde blokta 14 px payla durur. P2 en hassas iniş; tabeladaki "taşın üstünde dur" yolu bu yüzden önemli.

## 7. Deneme defteri

Çözücü (sekiz koşu; makine yükü 20-57): 1-3) q3, q7, q5 `--iz`, 45 sn: üçü de süre doldu · 4) q6 200 sn: süre doldu · 5) q2 200 sn: **geçilir** (9,7 sn), iz dökümünde süre doldu (sonradan: kestirmeyle de geçiliyor) ·
6) açılım ölçümü: q1 **geçti** (75 açılım, 10 sn; düzeltilmiş kopya, blokla mı kestirmeyle mi bakılmadı), q6 yok · 7) q6c, q6b yok (`ō` yolun üstündeydi), q5 süre doldu · 8) q6b, q6c yok, q3 yok (adaya vardı), q5b yok, **q2 bloksuz geçti (kestirme)**, **q4 geçti** (677 açılım, 29 işlemci sn, 10,4 sn).
Tuş tuş oynatma (çözücüsüz, `dene_k.ts`, takılan blok düzeltilmiş kopyada): f1, f3, f7 ve P5'in vuruştan çıkışa kadarki bölümü ile q6 **bloktan çıkış zeminine dek** oynandı; P5'in dalışı ayrı oynandı; P4'te kamanın iki kapıyı açık tuttuğu görüldü; f2'de bloğun yerine oturması görüldü, son iniş ve atlayış oynanmadı (aynı oda f1'de geçildi); f6'nın ikinci vuruşu oynanmadı (daha dar q6'da geçildi). f3 bacaları ve bütün bağlantılar denenmedi.
