# Agra (id `agra`) · bölüm tasarımı

**Omurga:** yansı `ĭ ĩ Ĭ`. **Havuzdan eşler:** ışık `Ş Ñ Ü Ä` (5), terazi `â` (6), ters yerçekimi `à` (7 ve meydan).
**Havuz dışından:** derin su `W` (2), kayık `-` (3), sarkaç zincir `ö` (4), çatlak taş `X` ve ok `> <` (7). Ritim bloğu `{ }` hiç yok. Gelgit bilerek yok: Agra'da gelgit olmaz, üstelik bekletir.

**Şehrin fikri: cevap.** Tac Mahal'in batısında cami, doğusunda onun tıpkısı bir yapı durur. O yapının işlevi değil adı vardır: *jawab*, "cevap". Yalnız simetri için yapılmıştır.
Bölümde de her sorunun cevabı çizginin öbür yanındadır.

Harita dosyaları (`docs/devir/tasarim/agra/`): `sehir_son.txt` sekiz sahnenin yan yana hâli (326 sütun, bağlantılar dâhil), `p1.txt … p7.txt`, `varis.txt`, `meydan.txt` tek tek, `kur.py` hepsini çizen betik.

## Kanıtın sınırı (önce oku)

- **Motorda oynatıldı:** bütün taslak, tek haritada, baştan sona, oklar açık: üç hatıra, pul ve nazarla 81,07 sn'de, ölüm yok. Kolay hat (toplamadan) aynı motorda daha önce 72,7 sn sürdü.
- **Hesap modelinde:** zayıf oyuncu (zıplayış x0,95, koşu ve dash x0,92) da sonuna vardı, 77,2 sn; toplayarak 86,1. Model motorla 0,01 sn'ye kadar örtüştü, ama zayıf oyuncu motorda oynatılmadı. Aşağıdaki pencere ve kestirme sayıları bu modeldendir.
- **Çözücü:** kanıt YOK. Meydan iki kez çözdürüldü (`--iz`, 45 sn tavan, dolu makine): dört çiçekli hâli de iki çiçekli hâli de bitmedi. Bu ne olumlu ne olumsuz kanıttır. Kurucunun ilk işi `--parca <n>` olsun; ilk bakılacak yer meydan, sonra 3 ve 5.
- **Hiç denenmedi:** düşmanlar (`e h f`), boss, `--sil`, `sehir-hizli`, `verify-*`, `audit-*`. Harita depoya konmadı.
- Sekiz denemenin sekizi de harcandı; dökümler `lab3.txt … lab8.txt`.

---

## 1. His ve tempo

**His:** Çizginin öbür yanında yürüyen ikizine bakarak oynarsın; "ben nereye gideyim" değil "o nereye varsın" dersin, cevabı bulunca ikiniz birden akarsınız.

| # | Yer | Tempo | Oyuncunun sorusu | Eş | Bilenin süresi (tam / zayıf) |
|---|---|---|---|---|---|
| 1 | İtimadüddevle | öğren | NEREDE durayım? | baca | 6,5 / 6,8 sn |
| 2 | Mehtab Bağı | vay, nefes tut | NEREDEN ineyim? (ters cevap) | derin su, baca | 9,3 / 9,7 |
| 3 | Yamuna | ak | NE ZAMAN zıplayayım? | kayık `-` | 11,0 / 11,3 |
| 4 | Kale hendeği | uç | Geride kalan çanı KİM çalsın? | zincir `ö` | 4,0 / 5,8 |
| 5 | Aynalı Köşk | dur, düşün | HANGİ oda açık kalsın? (ters cevap) | ışık `Ş Ñ Ü Ä` | 10,7 / 10,8 |
| 6 | Tac'ın su düzeneği | tart, sonra koş | Yükselmek için NEYE bineyim? | terazi `â` | 8,5 / 8,9 |
| 7 | Büyük Kapı | sına | AŞAĞISI neresi? | `à`, `X`, ok | 10,2 / 10,9 |
| M | Uzun havuz | çöz | KAÇ KEZ geçeyim? | `à` | 11,4 / 12,1 |

**Tek kural, üç kez derinleşir:** x' = 2·eksen − x, yükseklik aynı. Önce *yer* sorulur (1, 2), sonra *zaman ve hareket* (3, 4), sonra *ikizin engel tanımaması* (5). En sonda ayna başka bir aynayla çarpılır: 6'da terazi (biri iner, öbürü kalkar), 7'de ve meydanda yerçekimi (yukarısı aşağısı olur).

Yol coğrafyayı izler: doğu kıyısı (İtimadüddevle, Mehtab Bağı) → nehir → kale → Tac'ın dış avlusu → Büyük Kapı → havuz.

---

## 2 ve 3. Parçalar ve taslaklar

Sol sütun satır, üst iki satır parçanın kendi sütun numarasıdır. `P` yalnız başlangıçtır. Koordinatlar (sütun,satır).

### 1. İtimadüddevle · "Nerede durayım?" (öğren)

- **Yer:** kakma işiyle tanınan zarif mermer türbe, halk arasında "Bebek Tac". Oyun kulelerin arasında geçer, türbenin içinde değil.
- **İlk ipucu:** kulelerin altından geçerken (x≈12) sağdan sana doğru yürüyen ikizin (20,13)'teki çiçeği kendiliğinden yakar. Kural yazısız görünür.
- **Birbirine muhtaç:** üçüncü çiçek türbenin duvarında, yüksek bir niştedir. Aynası tek bir yerdir: az önce altından geçtiğin iki kulenin arası. Baca olmadan o yüksekliğe çıkılmaz, yansı olmadan bacaya girmek için neden yoktur.
- **Yanlış deneme:** havadaki çiçeğe (18,10) kendin zıplarsın, bir şey olmaz; ikizin o sırada öbür yandadır. Zemin düz, ceza yok.
- **Çözüm:** x≈14,5'te zıpla (18,10 yanar) · kulelerin arasına gir, iki sekmeyle 5. satıra (21,5 yanar) · 25. sütundaki kapı açılır.
- **Akan hat:** kulelerin altında zıpla, iki sekme, bırak, koşarken x≈14'te bir zıplayış, açılan kapıdan geç. Bilen hiç durmaz.
- **Hatıra:** yok. **Baca:** 1. Düşman yok.

```
    0         1         2         3
    01234567890123456789012345678901
  0          #   #      ########
  1          #   #      ########
  2          #   #      ########
  3          #   #      ########
  4          #   #      ########
  5          #   #      #ĩ######
  6          #   #      ########
  7          #   #  ĭ   ########
  8          #   #      ########
  9          #   #      ########
 10          #   #    ĩ ########
 11          #   #           Ĭ
 12                          Ĭ
 13   P  ? n            ĩ    Ĭ
 14 ################################
 15 ################################
 16 ################################
 17 ################################
 18 ################################
 19 ################################
 20 ################################
 21 ################################
 22 ################################
 23 ################################
```

### 2. Mehtab Bağı · "Nereden ineyim?" (vay, nefes; ters cevap)

- **Yer:** Tac'ın tam karşısındaki ay ışığı bahçesi. Nehrin kumu altında kalmıştı; 1990'larda kazılınca büyük sekizgen havuzu ortaya çıktı. Siyah Tac efsanesi de burada anlatılır ("efsane derler").
- **İlk ipucu:** kazı kesitinde, toprağın *içinde* parlayan bir çiçek. İkizin de toprağın içinde yürüyor.
- **Birbirine muhtaç:** eksenin üstünde göğe dek duvar var, tek geçit havuzun dibi. Toprağın içindeki çiçeğe (22,18) ancak sen sol kolun cebindeyken, su altında; havadaki çiçeğe (13,8) ancak sen sağ koldan fırlayıp bacadayken ikizin varır. Cevap göründüğünün tersi: soldaki çiçek için sağa, sağdaki için sola. Cebi görmeden geçen bacada kapıyı kapalı bulur, sudan geri döner: asıl soru dalmadan önce sorulur.
- **Yanlış deneme:** herkes önce havadaki çiçeğe zıplar, tutamaz ve havuza düşer. Yanlış, seni doğru yere (suya) indirir.
- **Çözüm:** dal · 17-18. satırdaki cebe gir (22,18 yanar) · dipteki geçitten sağ kola · yüzeyden üç duvar sekmesi, daha ilkinde (13,8) yanar · bacanın üstünden sağa, kapı açık.
- **Akan hat:** dal, cep, geçit, fırla, sek, koş: tek nefeste 4,8 sn (nefes 6 sn). İki dalışta da olur: önce cep, çık nefes al, sonra geçit; cepsiz geçiş 4,0 sn. Sıkı bulunursa bütün havuzu bir satır yukarı al.
- **Kapan yok:** iki kolun da ağzı nefes yeri; kapı kapalıyken sağdan suya geri dönülür.
- **Hatıra:** yok. Çıkış terasında maymun `h` (28,5). **Baca:** 1 gerçek (sağ kol, 0-12. satır).

```
    0         1         2         3
    01234567890123456789012345678901
  0                ###       #
  1                ###       #
  2                ###       #
  3                ###       Ĭ
  4                ###       Ĭ
  5                ###       Ĭ  h
  6                ###   ###########
  7                ###   ###########
  8              ĩ ###   ###########
  9                ###   ###########
 10                #ĭ#   ###########
 11                ###   ###########
 12   F ?  n       ###   ###########
 13 ############WWW###WWW###########
 14 ############WWW###WWW###########
 15 ############WWW###WWW###########
 16 ############WWW###WWW###########
 17 ##########WWWWW###WWW###########
 18 ##########WWWWW###WWW#ĩ#########
 19 ############WWW###WWW###########
 20 ############WWWWWWWWW###########
 21 ############WWWWWWWWW###########
 22 ################################
 23 ################################
```

### 3. Yamuna, ghat ve kayık · "Ne zaman zıplayayım?" (ak)

- **Fikir:** çiçeklerin yüksekliği nota gibidir. Orta (10. satır) = zıpla, alçak (13) = dur, tepe (8) = zıpla + yukarı dash. Kayık seni sağa taşırken ikizin karşı kıyıdan sola gelir ve notaları toplar: orta, alçak, tepe, orta. Sonuncusu *arkanda* kalır, çünkü çizgide yer değiştirdiniz.
- **İlk ipucu:** kayığa binince karşı kıyıdan ikizin de yola çıkar. İlk zıplayıştan önce ~1 sn bakacak zaman var.
- **Birbirine muhtaç:** tepe çiçeği ancak nehrin ortasında sağlam bir şeyin üstünden zıplanınca yanar. Oyuncunun x'i 29,8-31,2 olmalı; sol kıyıdan 21,7'ye, sağ kıyıdan 34,6'ya kadar gelinir, yüzenin yukarı dash'i de gövdeyi 192 px'te bırakır (151 gerekir). Kayık olmadan çözülmez.
- **Pencereler** (kayığa geri inmek şartıyla): orta 0,80 / 0,73 sn, tepe 0,65 / 0,58 sn (tam / zayıf). Alçak çiçekte ~0,3 sn ayağın güvertede olacak. Zıplarken ileri basılı kalsın: kayık saniyede 4 karo gider.
- **Yanlış deneme:** kaçan çiçek sönük, yananlar yanık kalır. Suya düşen ölmez; sola yüz, boş dönen kayığa yeniden bin, ~9 sn sonra aynı çiçektesin. Şehrin en uzun cezası budur (Riskler 3).
- **Akan hat:** basamakları koş, kayığa atla, zıpla, dur, zıpla + yukarı dash, zıpla; kapı sen nehrin ortasındayken açılır, hatırayı kap, kıyıya in.
- **Hatıra 1:** (38,10), son çiçekten sonra kayığın yolu üstünde; karşı kıyının kenarından zıpla + yukarı dash ile de alınıp kıyıya geri inilir (zayıf oyuncu da). **Düşman:** ghat basamağında `e` (5,9).

```
    0         1         2         3         4         5
    0123456789012345678901234567890123456789012345678901
  0                                           #####
  1                                           #####
  2                                           #####
  3                                           #####
  4                              ĭ            #####
  5                                           #####
  6                                           #####
  7                                           #####
  8 ####                        ĩ             #####
  9 #### e                                    #####
 10 ########                 ĩ         ĩ  C   #####
 11 ########  n                                 Ĭ
 12 ############                                Ĭ
 13 ############ F ?                ĩ           Ĭ
 14 ################---WWWWWWWWWWWWWWWWWWWWWW###########
 15 ################WWWWWWWWWWWWWWWWWWWWWWWWW###########
 16 ################WWWWWWWWWWWWWWWWWWWWWWWWW###########
 17 ################WWWWWWWWWWWWWWWWWWWWWWWWW###########
 18 ####################################################
 19 ####################################################
 20 ####################################################
 21 ####################################################
 22 ####################################################
 23 ####################################################
```

### 4. Agra Kalesi'nin hendeği, Adalet Zinciri · "Geride kalan çanı kim çalsın?" (uç)

- **Yer:** Cihangir, kalenin burcundan nehir kıyısındaki taş direğe altmış çanlı altın bir zincir gerdirmişti; haksızlığa uğrayan zinciri sallasın, çanlar sarayda çalsın diye (kendi hatıratı).
- **İlk ipucu:** çan (5,9), hendeğe atlayacağın yerin tepesinde asılı. Zıplayıp değersin, susar.
- **Birbirine muhtaç:** 13 karoluk dikenli hendek yalnız zincirle geçilir (kenardan geç zıplama payı ve dash dâhil en uzak 17,7. sütun, kıyı 19,0). Kale kapısını yalnız sol kıyıdaki çan açar; sen sağ kıyıdayken ona yalnız ikizin uzanır.
- **Çözüm ve akan hat:** zincir sola gelince zıpla tut, sağ uca çıkarken bırak. Bırakışının yayını ikizin sol uçta çizer ve çanı çalar; sen inmeden kapı açılmıştır. Karşıya geçiren bırakış aralığı 0,60 sn, çanı da çalan orta kısmı 0,40 sn (zayıf 0,35-0,40).
- **Yanlış deneme:** erken ya da geç bırakan karşıya iner ama çan susar, kapı kapalıdır. Geri dönmek gerekmez: kıyıda, kenardan bir karo içeride (18,9-20,1) zıplamak (zayıfta zıpla + yukarı dash) çanı çalar. Aynı kural, sakin hâli; ikinci "hah" burada.
- **Düşman:** inişte `e` (21,13). Zincirden üstüne inersen ezersin; kıyıda çan çalmak isteyen önce ondan kurtulur.
- **Ceza:** hendek ölümdür, bayrak 5 karo geride. **Hatıra:** yok. Parça bilerek kısa: nefes.

```
    0         1         2
    0123456789012345678901234567
  0         #########     #####
  1         #########     #####
  2         #########     #####
  3         #########     #####
  4         #########     #####
  5         #########     #####
  6             ö         #####
  7             ö         #####
  8             ö         #####
  9      ĩ      ö         #####
 10             ö         #####
 11             ö           Ĭ
 12             ö           Ĭ
 13  F ?                 e  Ĭ
 14 ######             #########
 15 ######             #########
 16 ######      ĭ      #########
 17 ######             #########
 18 ######             #########
 19 ######             #########
 20 ######             #########
 21 ######^^^^^^^^^^^^^#########
 22 ############################
 23 ############################
```

### 5. Agra Kalesi, Aynalı Köşk (Şiş Mahal) · "Hangi oda açık kalsın?" (dur, düşün; ters cevap)

- **İlk ipucu:** ışık tavandan iner, ortadaki aynaya vurup sağa döner. Sağ odanın perdesi açık, içinde bir çiçek parlıyor.
- **Tuzak düşünce:** "çiçek sağda, sağı açayım". Doğrusu sağı *kapatıp* sola girmek: ikizin perde tanımaz.
- **Birbirine muhtaç:** (23,6)'daki çiçeği yakan tek yer sol bacanın 6. satırıdır, sol bacanın tek girişi ışıkla açılan perde. Lamba olmazsa iki oda da kapalı kalır; yansı olmazsa sol odaya girmek için neden yoktur.
- **Yanlış deneme cevabı kendisi söyler:** açık sağ odaya girip çiçeğe tırmanırsın, olmaz; ama girdiğin an *kapalı* sol odanın dibindeki çiçek (11,13) yanar. "İkizim kapalı odaya girdi!" Ceza yok.
- **Çözüm:** ortadaki aynaya in (ışık sola, sol perde açılır) · sola gir, bacada 6. satıra çık (23,6 yanar) · in, aynaya yeniden in (ışık sağa) · sağ odaya gir (11,13 yanar, kapı açılır) · bu kez kendin için tırman, üstteki koridordan çık.
- **Akan hat:** basamak, ayna, sol, sek sek, düş, ayna, sağ, sek sek, çık. İki yarı birbirinin aynası.
- **Kapan yok:** çevrilen ayna odaların dışındadır, içerideyken perde üstüne kapanmaz. `==` basamakları (14-15 ve 19-20) aynaya basmadan geçmeyi sağlar, silinmesin.
- **Hatıra 2:** sol bacanın tepesi (10,4), çiçekten bir sekme yukarıda. **Baca:** 2. Düşman yok, burada düşünülür.

```
    0         1         2         3
    012345678901234567890123456789012345
  0     ################################
  1     ################################
  2     ################################
  3     ################################
  4     ######C  Ş   Ñ   #          Ĭ
  5     ######   #       #          Ĭ
  6     ######   #       # ĩ        Ĭ
  7     ######   #       #   ###########
  8     ######   #   ĭ   #   ###########
  9     ######   #       #   ###########
 10     ######   #       #   ###########
 11     ######   Ä       Ä   ###########
 12     ######   Ä       Ä   ###########
 13     ###### ĩ Ä       Ä   ###########
 14     #########Ü   Ñ   Ü##############
 15                      ###############
 16 ##            ==   ==###############
 17 ## F  ? n            ###############
 18 ####################################
 19 ####################################
 20 ####################################
 21 ####################################
 22 ####################################
 23 ####################################
```

### 6. Tac'ın su düzeneği (purs) · "Yükselmek için neye bineyim?" (tart, sonra koş)

- **Yer:** Tac'ın havuzlarını besleyen suyu öküzler çekerdi: ip, makara, deri kova.
- **İlk ipucu:** sol kovaya basınca sağdaki kalkar; sen inerken ikizin sağ kuyuda, dipteki çiçeğe doğru iner.
- **Birbirine muhtaç:** çatıdaki baca ağzına dengedeki kovadan yetişilmez (gövdenin üstü 144 px'e çıkar, 126 gerekir). Sol kovayı batırınca sağ kova 4 karo kalkar. Dipteki çiçeği (20,19) de ancak sol kova en az 48 px batınca, seninle inen ikizin yakar. Terazi silinirse iki yol birden kapanır.
- **Cevap:** çıkmak için önce batacaksın.
- **Yanlış deneme:** doğruca sağ kovaya giden batar, baca uzaklaşır. Kuyunun dibi su: ölüm yok, duvarlardan sekerek 0,7 sn'de çıkılır.
- **Çözüm:** solda dibe dek in (1,6 sn, 20,19 yanar) · zıpla + sağ yukarı dash, ortadaki dikmeye · zıpla + yukarı dash, kalkmış sağ kovaya · batmadan bir daha zıpla + yukarı dash, bacaya · sekerken (13,3) yanar, kapı açılır.
- **Zaman baskısı:** dikmede 1,8 sn (zayıf 1,2) oyalanılabilir, sonra kova alçalır. Kovaya iniş bağışlayıcı: denenen 100 ayrı tuş süresinin hepsi tuttu.
- **Pul `$`** (14,1): aynı numaranın aynası. Önce sağı batır, sol kovadan *sol* bacaya çık (+6 sn). Kuralı anlayan bulur, kimse mecbur değil.
- **Baca:** 2 gerçek, ikisi de kullanılır. Sağ kıyı en az 6 sütun kalsın, yoksa duvardan sekip bacaya dönülür. Hatıra ve düşman yok.

```
    0         1         2         3
    012345678901234567890123456789012345
  0 ####################################
  1         ##### $ ###        Ĭ
  2         #####   ###        Ĭ
  3         #####ĩ  ###        Ĭ
  4         #####   ###   ##############
  5         #####   ###   ##############
  6         #####   ###   ##############
  7         #####   ###   ##############
  8                             ########
  9                             ########
 10                             ########
 11 ####             ĭ          ########
 12 ####                        ########
 13 ####                        ########
 14 ####                        ########
 15 #### F  ?                   ########
 16 #############âââ###âââ##############
 17 #############   ###   ##############
 18 #############   ###   ##############
 19 #############   ### ĩ ##############
 20 #############   ###   ##############
 21 #############WWW###WWW##############
 22 ####################################
 23 ####################################
```

### 7. Büyük Kapı (Darwaza-i-Rauza) · "Aşağısı neresi?" (sına)

- **İlk ipucu:** ilk ışıklı kapı seni tavana düşürür. Kuyuların ağzı çatlak taş, dibi diken; içlerindeki iki çiçek farklı derinlikte. İkizin de tavanda.
- **Birbirine muhtaç:** iki kulenin arasındaki kuyulara yalnız tavandan girilir. Kuyuda sekmek seni *aşağı* götürür, bırakınca yukarı düşersin. Her kuyuda gereken derinlik, *öbür* kuyudaki çiçeğinkidir: birincide sığ çiçeği görürsün ama derine (16. satır), ikincide derin çiçeği görürsün ama sığa (12) inersin.
- **Yanlış deneme:** birincide gördüğün çiçeğin hizasında duran boş çıkar, yeniden girer. Doğru derinlikten bir sekme fazla inen güvende (diken 24 px ötede), iki sekme fazla inen ölür; yanan çiçek yanık kalır, bayrak kapının önünde.
- **Çözüm:** kapıdan geç, tavana düş · birinci kuyuya zıpla, iki sekme (30,16 yanar) · bırak, tavana dön · ikinci kuyuya zıpla, bir sekme (20,12 yanar) · bırak, ikinci ışıklı kapı seni düzeltir, düz yürü.
- **Eller boş durmasın:** ağızdaki `X` üstünde 0,42 sn'den fazla duran `v`'ye düşer. Birinci kuyuda `>` (18,14), ikincide `<` (32,15) 2,1 sn'de bir atar; ölmeden girilebilen anlar birincide devrin ~1,7 sn'si, ikincide tamamı (tam ve zayıf).
- **Hatıra 3:** ikinci kuyuda gerekenden *derinde* (30,17), okun altında: gönüllü cesaret. **Düşman:** iki kulenin arasında `f` (25,9); tavandan koşana değmez, kuyudan aceleyle fırlayana değer.
- **Baca:** 2 (sayaç, oklar duvarı böldüğü için 4 sayar).

```
    0         1         2         3         4         5
    0123456789012345678901234567890123456789012345678901
  0 ####################################################
  1     ################################################
  2     ################################################
  3     ##############vvvvv#####vvvvv###################
  4     ##############     #####     ###################
  5     ##############     #####     ###################
  6     ###############XXX#######XXX####################
  7 ##      à                              à    Ĭ
  8 ##      à                              à    Ĭ
  9 ## ? F  à                f             à    Ĭ  n
 10 ########          #   #     #   #       ############
 11 ########          #   #     #   #       ############
 12 ########          # ĩ #     #   #       ############
 13 ########          #   #  ĭ  #   #       ############
 14 ########          >   #     #   #       ############
 15 ########          #   #     #   <       ############
 16 ########          #   #     # ĩ #       ############
 17 ########          #   #     # C #       ############
 18 ########          #   #     #   #       ############
 19 ########          #   #     #   #       ############
 20 ########^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^############
 21 ####################################################
 22 ####################################################
 23 ####################################################
```

### Parçaların bağlanışı (haritayı kuran için)

| Parça | Başladığı sütun | Genişlik | Zemin satırı (giriş → çıkış) | Bayrak | Eksen | Kapı `Ĭ` |
|---|---|---|---|---|---|---|
| 1 | 0 | 32 | 14 → 14 | başlangıç | 16 | 25 |
| 2 | 32 | 32 | 13 → 6 | (2,12) | 16 | 25 |
| 3 | 64 | 52 | 8, 10, 12, 14 → 14 | (13,13) | 29 | 44 |
| 4 | 116 | 28 | 14 → 14 | (1,13) | 12 | 24 |
| 5 | 144 | 36 | 16, 18 → 7 | (3,17) | 17 | 32 |
| 6 | 180 | 36 | 11, 16 → 4 | (5,15) | 17 | 27 |
| 7 | 216 | 52 | 7, 10 → 10, `@` (50,9) | (5,9) | 25 | 44 |

- `sehir_son.txt`'nin 0-267. sütunları yol (`game/cities/agra.ts`), 268-273 varış (yazılmaz, `finales/index.ts` koyar), 274-325 meydan (`game/finales/agra.ts`). Meydan kapısı `@` taslakta çizili değildir, yeri 7. parçada (50,9).
- Yol 268 sütun, bayrak araları 30-43. En derin iniş 5 satır, dibi hep ekranda.
- Her parçanın kapısı göğe dek kapalı bir duvarın altındadır (duvar 0. satırdan başlar, üstünden aşılmaz).
- **Ölçüt** (`challengeOf` sayımının aynısı): 13 baca (sınır 6; gerçekten tırmanılan 7, puldaki 1), 48 zamanlama karosu (sınır 40), 7 tür `X à â - ö > <` (sınır 7, pay yok), düz yol en çok 16 (sınır 16, 26. sütunda, pay yok).

---

## 4. Meydan yolu: Çarbağ'ın uzun havuzu · "Kaç kez geçeyim?"

Bahçenin ortasındaki mermer havuz, içinde Tac görünsün diye oradadır. Burada iki ayna çarpışır: eksen sağı sola, ışıklı kapı yukarıyı aşağıya çevirir. Dört köşede dört çiçek, bir havuz, üç kapı.

- **İlk ipucu:** çiçekler dört köşede; ikisi yerde, ikisi tavanda. Çiçek, ikizin yaklaştıkça parlar (motorda var): sıcak soğuk oyunu gibi okunur. Düz yürüyünce sağ alttaki kendiliğinden yanar.
- **Tek kural:** her geçiş seni ters çevirir. Tek sayıda geçen tavandadır, çift sayıda geçen yerde.
- **"Hah" anı:** ışıklı kapıdan geçmek için değil, *geri dönmek* için girilir. Girip hemen çıkan ters kalır ve bulunduğu yanın tavanına düşer.
- **Çözüm:** 14. sütundaki kapıya gir, geri çık: sol tavan (24,10 yanar) · tavandan aynı kapıya zıpla, düzelip yere in · bir kez daha geç, bu kez ileri: tavandan havuzu aş · 22. sütundaki kapı seni düzeltir, sağ yere inersin (12,19 yanar) · aynı kapıya gir, geri çık: sağ tavan (12,10 yanar), çıkış açık · tavandan koridora, 33. sütundaki kapı düzeltir, basamaklardan arenaya.
- **Yanlış deneme:** hiç düşünmeden düz geçen de kapana kısılmaz, geri dönüp tamamlar (17,9 sn; bilen 11,4). Ölüm yalnız havuzun dikeninde.
- **Kapalı kestirmeler:** iki yan tavana düz yerçekimiyle çıkılmaz (145 px gerekir, zıpla + yukarı dash 98); yan duvarlardaki su perdesi `;` sekmeyi keser; havuzu düz yerçekimiyle aşmak 128 px ister, 88 var.
- **Nazar boncuğu `!`** (6,10): sol duvardaki `%` nişi, çıkış koridorunun aynadaki karşılığı. Sağda koridor varsa solda da olmalı! Sol tavana çıkınca sağa değil sola yürü (+1,6 sn). Zayıf oyuncu da alır (model).
- 18 zamanlama karosu (`à`), baca yok. Karolar yalnız `? n ĩ ĭ Ĭ à ; ^ % !`: finalde yasak olan hiçbiri yok. Taslağın sağındaki `E` yalnız denemenin sonudur, finale yazılmaz.
- Varış (6 sütun, bayrak) `game/finales/index.ts`'ten gelir; taslağın ilk sütunu onun hemen sağıdır.

```
    0         1         2         3         4         5
    0123456789012345678901234567890123456789012345678901
  0 ##########################################
  1 ##########################################
  2 ##########################################
  3 ##########################################
  4 ##########################################
  5 ##########################################
  6 ##########################################
  7 ##########################################
  8 ##########################################
  9 ##########################################
 10 ######!%%%; ĩ ######### ĩ     Ĭ  à
 11 ######%%%%;   #########       Ĭ  à
 12 ##########;   à  ;;;  à    ;##############
 13 ##########;   à  ;;;  à    ;##############
 14 ##########;   à  ;;;  à    ;##############
 15 ##########;   à  ;ĭ;  à    ;##################
 16 ##########;   à  ;;;  à    ;##################
 17               à  ;;;  à    ;##################    E
 18               à  ;;;  à    ;########################
 19   ?  n      ĩ à  ;;;  à ĩ  ;########################
 20 ###############^^^^^^^##############################
 21 ####################################################
 22 ####################################################
 23 ####################################################
```

**Boss (Kakma Fil: `crush` + `shadow`, öfke `rally`, can 4; kayıt hazır, dokunulmaz).** Üç hamle bu şehrin dersidir: `shadow`da ikizin ayağa kalkar ve bu kez seni kovalar, `rally`de topu ayna gibi geri yollarsın.
Bu yüzden arenada yansı **olmasın**: motor, kapısı açılmış eksenin ikizini 24 sütun boyunca çizmeyi sürdürür, boss'un gölgesiyle karışır. Taslakta eksen arenaya 34 sütun uzak. Arena düz kalsın; bu hamleler sahanlık istemez.

---

## 5. Görünüş, kişiler, tabelalar

### Zemin, süs, ışık (çizer için; `mat`, `cap`, `sheet` adları `terrainDraw.ts`te var)

| # | Zemin (`PART_LOOKS`) | Süs ve sahne | Işık |
|---|---|---|---|
| 1 | fildişi mermer: `marble` + `stone`, `sheet: 'lattice'` (delikli mermer kafes) | duvarda kakma servi, vazo, nar; kulelerin tepesinde küçük kubbeli köşkler | sabah, pembe altın |
| 2 | kazı toprağı: `earth` + `grass`, havuzun içi ince tuğla | havuzun lotus kenarı, kazı ipi ve fırçalar, yasemin | gece, ay; ikiz mavi parlar |
| 3 | ghat: `sand` + `stone` | bağlı kayıklar, uzakta sisin içinde Tac'ın silueti | şafak, sis |
| 4 | kale: `ashlar` + `merlon`, koyu kırmızı kumtaşı | zincirde çanlar, burçlar, karanlık hendek | öğle, sert gölge |
| 5 | köşk: `marble` + `brass`, `sheet: 'glass'`, koyu petrol yeşili | duvarda sayısız küçük ayna, huzme değince parıltı; kandiller | loş, tek huzme |
| 6 | kuyu evi: `brick` + `stone`, ince tuğla (`bh` küçük) | makara, ip, deri kova (`â`), dışarıda dönen öküz | ikindi |
| 7 | Büyük Kapı: `quadratum` + `stone`, kırmızı taşta beyaz mermer bordür | tavanda geometrik kakma (oyuncu orada koşar), sıra sıra küçük kubbe | gün batımı, kapı ağzından beyaz ışık |
| M | beyaz mermer: `marble` + `stone` | servi sırası, fıskiye (`;`), nilüfer havuzu | öğle beyazı, suda ters Tac |

- `ĭ` her parçada o yerin orta çizgisidir: mermer şerit, kazı ipi, nehirde ışık yolu, zincir direği, huzme, makara ipi, kapı bordürü, fıskiye.
- `Ĭ` iki kanatlı kakma çiçek: her yanan nilüferde bir taşı renklenir, kaç tane kaldığı kapıdan okunur.
- 2. parçada ikiz toprağın üstüne çizildiği için kontrastı korunsun. 4. parçada ikizin elinde soluk bir zincir olsun, boşlukta asılı kalmasın.
- Mezarın ve caminin içinde oyun geçmez; Tac hep uzakta ve saygılı.
- Canlılar: `e` palmiye sincabı, `h` makak maymunu, `f` arı, dost hayvan tavus kuşu. (`game/art.ts`teki `boar` ve `horse` TASLAK.)

### Kişiler (adlar `game`, `lib`, `components` içinde grep ile arandı, hiçbiri yok)

| Kişi | `look`, yer | Ne anlatır |
|---|---|---|
| Kakma Ustası Farhan / Farhan the Inlay Master | `zanaatkar`, 1 (7,13) | Taşı nasıl oyup taşa gömdüğünü. Kaybolan üç kutu: kayığın yolunda, aynalı köşkün sol bacasında, Büyük Kapı'nın ikinci kuyusunda. |
| Şekerci Rukhsana / Rukhsana the Sweet Maker | `teyze`, 2 (7,12) | Kabaktan yapılan petha şekerini. Bahçenin kumdan nasıl çıktığını. "Siyah Tac'ı arayan çok; ben suya bakar, onu her gece görürüm." |
| Kayıkçı Harish / Harish the Boatman | `usta`, 3 (10,11) | "Zıplarken kayıkla birlikte ileri git, yoksa nehir seni bana geri verir." |
| Rehber Meera / Meera the Guide | `rehber`, 5 (8,17) | Cevap yapısını. Pul için fısıltı: "Suyu çeken iki kovanın iki de bacası var. Herkes sağdakine çıkar." |
| Kapı Görevlisi Iqbal / Iqbal the Gatekeeper | `amca`, 7 (47,9) | Büyük Kapı'nın tepesindeki küçük kubbeleri sayar: önde on bir, arkada on bir. |
| Bahçıvan Suresh / Suresh the Gardener | `genc`, meydan (5,19) | "Bu bahçede sağda ne varsa solda da vardır. Koridorun da." (nazar) |

### Tabelalar (öneri; harita donunca yeniden okunacak)

| Yer | TR | EN |
|---|---|---|
| 1 (5,13) | İkiz Kuleler: Nilüferlere sen değil, yansın değmeli. O hep seninle aynı yükseklikte, çizginin öbür yanında. | Twin Towers: Your reflection must touch the lotuses, not you. It is always at your height, across the line. |
| 2 (4,12) | Mehtab Bağı: Soldaki çiçek için sağa, sağdaki çiçek için sola. Nefesin altı saniye yeter. | The Moonlight Garden: Go right for the flower on the left, left for the one on the right. Your breath lasts six seconds. |
| 3 (15,13) | Yamuna: Yüksek çiçekte zıpla, alçakta dur, tepedekinde zıplayıp yukarı dash at. Zıplarken ileri bas. | The Yamuna: Jump for a high flower, stand still for a low one, jump and dash up for the highest. Hold forward as you jump. |
| 4 (3,13) | Adalet Zinciri: Zincir sana gelince zıpla, öbür uca çıkarken bırak. Çan geride kalır, ama sen yalnız değilsin. | The Chain of Justice: Jump when the chain swings to you, let go as it climbs the far side. The bell stays behind, but you are not alone. |
| 5 (6,17) | Aynalı Köşk: Aynaya in, ışık yön değiştirsin. Yalnız bir oda açık kalır; ikizin perde tanımaz. | The Mirror Palace: Land on the mirror to turn the light. Only one room stays open; your twin ignores curtains. |
| 6 (8,15) | Su Kovaları: Biri inerse öbürü kalkar. Yükselmek için önce bat, sonra acele et. | The Water Buckets: When one sinks, the other rises. To go up, sink first, then hurry. |
| 7 (3,9) | Büyük Kapı: Işıklı kapı yerçekimini ters çevirir. Kuyuda gördüğün çiçeğin değil, öbür kuyudakinin derinliğine in. | The Great Gate: The glowing doorway flips gravity. In each shaft, go as deep as the flower in the other one. |
| M (2,19) | Uzun Havuz: Işıklı kapıdan her geçiş seni ters çevirir. Girip geri çıkmak da bir geçiştir. | The Long Pool: Every pass through a glowing doorway turns you over. Stepping in and back out counts too. |

Tabela 4 ve 5 cevabı yarım söyler; zayıf oyuncu takılırsa 4'ün iniş kıyısına (20,13) ikinci bir tabela: "Çan sustu mu? Burada, kenara yakın zıpla."

**Öbür metin için tohumlar**
- Takma ad: "Suda İkizi Olan Şehir". Alt başlık: "Mermer ikizler, gömülü havuz ve adalet zinciri".
- Defter notu: Gezgin sayfayı ortadan katlamış. Tac'ın yalnız sol yarısını çizmiş, mürekkep kurumadan defteri kapatmış; sağ yarıyı defter kendisi çizmiş.
- Hatıra: "Nilüfer Kakmalı Kutu" (EN "Lotus Inlay Box"). Laflar: "İkizin geçti, sen kaldın." · "Yansın bile şaşırdı." · "Çan çaldı, ama senin için değil."
- Üç bilgi: cevap yapısı; kumun altından çıkan bahçe; altmış çanlı zincir. Gizli bilgi: Tac'ın suyunu çeken öküzler.
- Dayandığım bilgiler (yazar bir kez daha doğrulasın): İtimadüddevle'yi Nur Cihan babası için yaptırdı, 1622-1628; Mehtab Bağı 1990'larda kazıldı; Siyah Tac sözü 17. yüzyıl gezgini Tavernier'den gelir ve kanıtlanmamıştır; zincir Cihangir'in hatıratında geçer; Büyük Kapı'nın kubbeleri 11 + 11. Hepsi bellekten yazıldı, ağdan bakılmadı.

---

## 6. Riskler ve kurana notlar

### Mekanik gerekli mi (kurucu `--sil` ile sınasın; beklenen: hepsinde ÇÖZÜLEMEZ)

| Parça | Sil | Neden geçilemez | Bugünkü dayanak |
|---|---|---|---|
| 3 | `-` | tepe çiçeğine kıyıdan ve sudan yetişilmez | model taraması |
| 4 | `ö` | en uzak atlayış 17,7. sütunda dikene iner, kıyı 19,0 | model taraması |
| 5 | `Ş` | sol odanın tek girişi perde | geometri |
| 6 | `â` | baca ağzı 18 px yukarıda, dip çiçeği kuyuda | model taraması |
| 7 ve M | `à` | kuyuların ve tavanın tek yolu | geometri |

1'de `ĩĬ` birlikte silinince parça koşarak geçilir. 2'de dalış ve baca yine zorunludur, ama cebe girmek ve "nereden ineyim" sorusu kalmaz: yansıyı gerekli kılan cebin çiçeğidir (22,18), silinmesin.

### Riskler, önem sırasıyla

1. **Kapı ve çiçek en yakın eksene bağlanır, parçaya değil.** İlk taslakta 3. parçanın kapısı 47. sütundaydı ve 4. parçanın eksenine daha yakındı: modelde dört çiçek de yandı, kapı hiç açılmadı. Parça genişliği ya da kapı yeri değişince yeniden say: kendi ekseni, komşu eksenden en az 3 sütun yakın olmalı. `sehir-hizli` tamamen kapısız kalan ekseni söyler, komşuya kayan tek bir çiçeği söylemez. Bugünkü eksenler (yolun başından): 16, 48, 93, 128, 161, 197, 241.
2. **Çözücü, meydan.** Dört ve iki çiçekli hâlleri 45 sn'de (dolu makine) bitmedi; oysa 9,2 sn'lik elle yazılmış çözüm motorda çıkışa varıyor. Neden: `solver.ts` en sağdaki durumu önce açar ve yanan çiçeği ilerleme saymaz; önce havuzun sağını tüketir, sola dönüşü en son dener. Sadeleştirme sırası: (a) alttaki iki çiçeği (12,19 ve 24,19) sil: zaten kendiliğinden yanarlar, soru aynı kalır, çiçek durumu 16'dan 4'e iner; (b) sol geçidin tavanına (0-9. sütun, 17. satır) `v` koy, ters yolcu varışa sızmasın; (c) son çare (24,10)'u da sil: sol tavan yalnız nazar için kalır, yol hep sağa akar, ama soru iki yerine bir kez sorulur.
3. **Yamuna'nın cezası uzun** (~9 sn) ve çözücüde kayık + dört çiçek + yüzme büyüyebilir (eksik çiçekle karşıya varan her dal suyu ayrıca tarar). Önce suyu iki satıra indir (oynanış değişmez, denenmedi), sonra son çiçeği (25,10) sil. Tepe çiçeği (28,8) kesilmez ve alçaltılmaz: 10. satırdayken kıyıdan atlayan yakıyordu, kayığı zorunlu kılan odur.
4. **4. parçanın inişi 5 karo** ve üstünde `e` yürür; `verify-enemies` burada üç ölümü aşarsa önce `e`'yi kaldır, sonra parçayı 32 sütuna çıkar (kapı 28. sütuna; eksen bağı yine doğru kalır).
5. **Işık parçasında ayna tek karo:** her iniş onu çevirir. Kenardan sekip iki kez inen oyuncu ışığı istemeden geri alır; ışığın döndüğü gözle görülür, yeniden inmek yeter. Oynatınca rahatsız ediyor mu, ona bak.
6. **Terazinin üstünde 5 satır boşluk şart:** tabela, süs, hatıra konmasın. Çukurun dibi su kalsın.
7. **7. parçada ters sızıntı:** ilk kapıdan girip geri çıkan oyuncu giriş kuyusundan (0-3. sütun) baş aşağı 6. parçaya çıkabilir. Kapan değil, geri döner; çözücü orada zaman harcarsa giriş kuyusunu iki sütun genişlet. Ters bölgeye bayrak konmasın.
8. **Kabul edilen kestirme:** 7'de dikene düşerken (ölerek) çiçek yakmak. Bedeli ölümün kendisi, ikinci girişte öbür çiçek yine ister.
9. **Ölçüt payı yok:** okları ya da zinciri silen tür sayısını 7'nin altına düşürür; araya eklenen her düzlük 16 sınırını aşar.
10. **Kamera yansıya göre açılmaz** (koşarken ileride ~14-15, geride ~9 sütun görünür). Bu yüzden çiçekler eksene en çok 6, arkada kalanlar en çok 4,5 sütun uzakta. İstisna 4. parçanın çanı: inen oyuncunun 14 sütun gerisinde kalır, yandığını ses ve önünde açılan kapı söyler; sola dönünce ekranın kenarında görünür. Oynatınca uzak gelirse hendeği bir karo daralt (6-17) ve çanı (6,9)'a al: uzaklık 12 sütuna iner, çanı çalan pay 0,50 sn olur, ama zincirsiz geçişe yalnız 5 px kalır (şimdi 21).
11. **`audit-reach`:** hatıra 1 suyun üstünde asılı. Kayıktan da kıyıdan da alınır (kıyıdan alış model ölçüsü), ama denetim ikisini de dayanak saymazsa (42,11)'e al.
12. **Benzerlik:** `à` Uyuni ve Bakü'de, terazi Dunhuang ve Siem Reap'te, huzme ve nehir Varanasi'de var. Hiçbirinin dizilimi alınmadı. En yakın duran Uyuni: orada iki yüz üst üstedir, burada yan yana.

### Motor ve araç gözlemleri (kusur olduğu kanıtlanmadı)

- **Sessiz yanlış bağ (kod okuması, koşulmadı):** `harikaProblem` (`game/harika.ts:194`) yalnız çiçeksiz ya da kapısız ekseni yakalar. En küçük örnek: eksenler 10. ve 30. sütunda, ikisinin de çiçeği ve kapısı var; 10'un parçasından bir çiçek 21. sütuna konursa 30'a bağlanır, uyarı çıkmaz, 10'un kapısı eksik çiçekle açılır, 30'unki hiç açılmayabilir. `tasarim-denetim`e "iki eksene uzaklık farkı 3 sütundan az" uyarısı iyi olur.
- Kapı açıldıktan sonra da ikiz 24 sütun boyunca çizilir (`game/render.ts` `twinOf` çağrısı `done`'a bakmaz). Agra'nın arenası uzakta, sorun çıkarmaz; ekseni boss'a yakın koyan başka harita karıştırır.
- `parca-lab`: `--oyna` ile `--zayif` birlikte verilince zayıf fizik uygulanmaz; `--sure` dolunca hiçbir ara sonuç yazılmaz.

### Yedek fikirler (parça zayıf bulunursa yerine)

- Tek zıplayışın yayına dizilmiş üç çiçek: yayı ikizin çizer.
- Evren kapısı `0 ( )` ile Beyaz Tac / Siyah Tac: ikizin öbür evrende yürür.
- İtilen sandıkla "karşıdaki kaidenin aynısını kur".
- Kapsam dışı, ana oturuma: 3. parçanın dört çiçeği dört ayrı nota çalarsa geçiş küçük bir ezgi olur (ses kodu ister).

---

## Laboratuvar dökümü

| # | Ne denendi | Sonuç |
|---|---|---|
| 1 | meydan, çözücü `--iz` | 45 sn'de bitmedi (yaklaşık 12 sn işlemci). Kanıt değil |
| 2 | meydan, tuş dizisi | ÇIKIŞ 9,19 sn |
| 3 | yedi sahne yan yana (3. ve 4. parçanın eski hâli) | ÇIKIŞ 65,37 sn |
| 4 | sekiz sahne, oklar açık, kolay hat | ÇIKIŞ 72,69 sn, ölüm yok |
| 5 | sekiz sahne, her şeyi toplayan | ÇIKIŞ 81,84 sn, ölüm yok; pul alınmadı (tuş dizisinin hatası) |
| 6 | dizi düzeltildi, dört parçada ölçü ayarı | ÇIKIŞ 81,10 sn; üç hatıra, pul, nazar; ölüm yok |
| 7 | meydanın iki çiçekli hâli, çözücü `--iz` | 45 sn'de bitmedi. Kanıt değil |
| 8 | **son harita** (4. parçanın çanı (5,9)'a alındı), oklar açık | ÇIKIŞ 81,07 sn; üç hatıra, pul, nazar; ölüm yok |

Tekrar: `node scripts/kos.mjs scripts/parca-lab.ts --harita=…/agra/sehir_son.txt --ok --oyna="$(cat …/agra/dizge_son.txt)"` (1 sn işlemci; sıra beklemesi uzun olabilir).

Ölçüm betikleri aynı klasörde: `model.py`, `oyna_hepsi.py` (tuş dizisini kurar, `zayif` ve `hepsi` seçenekleri), `olcut.py` (Çok Zor sayımı ve eksen bağları), `pencere_p3.py`, `pencere_p4c.py`, `kestirme_p3.py`, `kestirme_p4.py`, `kestirme_p6.py`, `ek_olcum.py`, `ek_olcum3.py`.
