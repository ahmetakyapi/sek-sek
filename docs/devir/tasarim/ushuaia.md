# Ushuaia · bölüm tasarımı

Çekirdek haritaları: `docs/devir/tasarim/ushuaia/k1.txt … k6.txt`, meydan `k7.txt` (aşağıdaki taslakların aynısı; 24 satır, kopyalanır).
Oynatan betik: aynı klasörde `robot2.ts` (`node scripts/kos.mjs --sure=90 <yol>/robot2.ts p3 md`), dökümler `deneme2.txt … deneme5-8.txt`.

## Kanıtın sınırı (önce oku)

- **Oynatma:** altı çekirdek ve meydan gerçek motorda bir robotla baştan sona oynatıldı, tam ve zayıf oyuncu ayrı ayrı. Hepsinin doğru çözümü geçti. Taslaklar **yalnız çekirdektir**: çevresindeki yol (rıhtım, koğuş, istasyon, bacalar, düşman, ok) denenmedi.
- **Kestirme taraması:** yüzlerce zıplayış + dash denemesi. Kanıta yakındır, kanıt değildir.
- **Çözücü:**
  - 5. çekirdek **geçilir** (10,8 sn'lik yol) ve çözücünün yolu tasarladığım çözümün aynısı: sağ girişten iki tur bekler, üçüncü sağ savruluşta dash ile bırakır, taştan çıkışa atlar.
  - 3. çekirdek **geçilir** (20,8 sn'lik yol; robotun yolu daha kısa). Adım dökümü 200 sn'de bitmedi, yani çözücünün hangi yolu bulduğunu göremedim: kurunca `--iz` ile oku. `--sil=Ŵ`: taş silinince geçilemiyor, **taş gerekli**.
  - Meydan 200 sn'de, 4. çekirdeğin ilk büyük hâli 45 sn'de **bitmedi** (makine yükü 40-50, 4 çekirdek): geçilmez demek değildir, kanıt da değildir. 1, 2 ve 6 çözücüye verilmedi.
  - Sekiz denemenin hepsi harcandı.
- `aralık a/b`: denenen b zamanlamadan a'sı geçti. Robotun ızgarasıdır, insan başarı oranı değildir.

## 1. His ve tempo

**His:** Rüzgâra emir verirsin, dünya kıpırdar; sen de onunla aynı anda koşar, karşıya onun getirdiği taşın üstünde varırsın.

| | Yer | Tempo | Oyuncunun sorusu | Eş mekanik |
|---|---|---|---|---|
| 1 | Muelle Turístico, liman vinci | öğren, uç | Hangi horoza değmemeliyim? | baca, uzun rüzgâr atlayışı |
| 2 | Beagle Kanalı | gerilim, dans | Durursam batarım, zıplarsam rüzgâr döner: nerede zıplayayım? | yüzen ada `+` |
| 3 | Martial Buzulu | düşün, koş (**ters cevap**) | Taş beni taşımıyorsa kimi taşımalı? | buz `I`, çatlak taş `X`, baca |
| 4 | Bayrak ağaçları | düşün, süzül (**ters cevap**) | Yolda rüzgâr iki kez dönecekse hangi rüzgârla kalkmalı? | uçurtma `ü` |
| 5 | Eski hapishane | nefes, say | Kaçıncı savruluşta bırakmalı? | sarkaç halat `ö` |
| 6 | Dünyanın Sonu Treni | en büyük akış | Kaçan taşa nasıl yetişilir? | tren `/` |
| M | Les Éclaireurs feneri | birleştir | Taş nerede durursa kapı açılır? | iki kat, üç horoz |

Ritim bloğu `{ }` hiç yok. Havuzdan beş eş kullanıldı: `+`, `I`, `ü`, `ö`, `/`.

**Rüzgârın dört kuralı (her parça bunlara dayanır).**
- Her değiş bir adım: durgun → sağ → sol → durgun. Bütün yelkenli taşlar birlikte gider (4 karo/sn), `|` ya da `#` önünde durur.
- **Gülün yüksekliği anlamını belirler** (ölçüldü, zeminin satırı g): **g-1** yürüyen değer, yani zorunlu ya da üstünden atlanır; **g-4** yalnız zıplayan değer ve her zıplayış tam bir adımdır, yani seçimdir. **g-2 ve g-3 kullanma:** tam zıplayış girerken ve düşerken iki kez çevirir, oyuncu saydığına inanmaz. Batan adanın üstünde g-3 doğrudur (ada 4 px alçaktır; tek adım ölçüldü).
- Taşın yazıldığı yer, parçaya **giriş rüzgârının** onu zaten götüreceği uçtur. Yoksa ölmek taşı bedavaya getirir.
- Her bayrağın yanında erişilebilir bir gül olur: bayrak hangi rüzgârı saklarsa saklasın oyuncu düzeltebilir.

**Giriş ve çıkış rüzgârı zinciri:** 1 → sağ, 2 → sağ, 3 → sağ, 4 → sağ, 5 → durgun, 6 → sağ; meydan kapısı durguna sıfırlar, meydan durgun biter. Boss arenası rüzgârsızdır.

## 2 ve 3. Parçalar ve taslaklar

Taslakta `P` denemenin başıdır, parça sınırı değildir. Parça genişliklerini dördün katına tamamla.

### 1. Muelle Turístico · "Hangi horoza değmemeliyim?"

- **Önce güvenli öğret (24 sütun, denenmedi):** rıhtım r20, kişi ve tabela, `ŵ` r19 c11. Önünde 2 satırlık kuru çukur (c15-24), içinde zeminle bir hizada `ŴŴŴŴ`. Horoza değince yelken şişer ve taş gider: peşinden koşup binersin. Kaçıran çukurdan iki karo zıplayıp çıkar.
- **Vince çıkış:** vincin ayağı 3 karo geniş, 9 satırlık baca (**baca 1**). Tepede bayrak.
- **İlk ipucu:** vinç kolunun ucunda bir horoz, karşıda yelkeni şişmiş gemi. Flama sağa uçuyor.
- **Birbirine muhtaç:** boşluk 12 karo. Arkadan rüzgâr olmadan geçilmez, rüzgâr da kolun üstündeki horoza değilirse döner.
- **Yanlış deneme:** yürüyüp geçen rüzgârı sola çevirir, kısa düşer, kolun başındaki bayraktan 2 sn'de dener. Üç kez değen de sağa döner: kaba yol da vardır.
- **Çözüm:** kısa bir zıplayışla horozun üstünden atla, kolun ucundan zıpla, tepede sağa dash, geminin güvertesine in.
- **Akan hat:** horozun üstü → kolun ucu → 12 karo uçuş → güverte: 2,6 sn.
- **Ölçü:** horozun üstünden 9/9 aralık; uçuş tam 14/30, zayıf 10/30. Durgunda ve karşı rüzgârda 0/64 (dash yönleri dahil). İniş 8 satır aşağıda; karşı güverte kolun ucundan görünsün.

```
   0         1         2         3         
   0123456789012345678901234567890123456789
 7  PF  ŵ
 8 ############
 9 ##
10 ##
11 ##
12 ##
13 ##
14 ##
15 ##
16 ##                      #######
17 ##                      #######
18 ##                      #######
19 ##                      #######
20 ##                      #######
21 ##                      #######
22 ##~~~~~~~~~~~~~~~~~~~~~~#######
23 ##~~~~~~~~~~~~~~~~~~~~~~#######
```

### 2. Beagle Kanalı · "Nerede zıplayayım?"

- **İlk ipucu:** küçük havuzda dört karoluk buz sandalı, **sol ucunun** üstünde bir horoz, karşı kıyıya dayalı yelkenli taş. Sandal ayağın altında batıyor.
- **Birbirine muhtaç:** sandal durmana izin vermez, zıplamak ise rüzgârı çevirir. Horozsuz taş gelmez, sandalsız horoza yetişilmez.
- **Yanlış deneme:** suya düşen yüzüp 1 sn'de kıyıya döner. Rüzgârı fazla çeviren kaybetmez, tur döner.
- **Çözüm:** (1) sol uçta zıplaya zıplaya rüzgârı sola getir, taş yola çıkar; (2) taş gelene dek **sağ uçta** zıpla, orada horoz yok; (3) taş yanaşınca sol uçta bir zıplayış (durgun), ikincide hem rüzgâr sağa döner hem sen kalkan taşın üstüne dash atarsın.
- **Akan hat:** hop, hop, hop, son hop aynı zamanda biniştir. Başlangıç rüzgârı ne olursa olsun 5-6 zıplayış, 6-7,5 sn.
- **Ölçü:** üç rüzgârın üçünden de tam ve zayıf oyuncu karşıya geçti. Son atlayış **dash ister** (dash'siz geçiş çıkmadı): tam 5/12, zayıf 3/12.
- **Dikkat, motor kusuru:** sandalda 0,27 sn'den uzun duran oyuncu "yüzüyor" sayılır ve zıplayamaz (6. bölüm, 1. madde). Çekirdek bugün de geçiliyor ama sıkı; kusur düzelirse parça 1 sn'lik adil hâline kavuşur.
- **Hatıra 1:** kıyıdaki fok kayasının tepesinde. Kaya 3 karo geniş, 5 satır baca (**baca 2**) (denenmedi).
- **Düşman:** kıyının üstünde iki uçan `f`. Sandalın üstüne koyma, ritmi böler.

```
   0         1         2         3     
   012345678901234567890123456789012345
17            ŵ
18 
19  P F           |         ŴŴŴŴ#######
20 ##########W++++W^            #######
21 ##########WWWWWW#~~~~~~~~~~~~#######
22 ##########WWWWWW#~~~~~~~~~~~~#######
23 #################~~~~~~~~~~~~#######
```

### 3. Martial Buzulu · "Taş kimi taşımalı?" (ters cevap)

- **İlk ipucu:** dar geçitteki horozdan geçince yelkenli taş kendiliğinden ayağına gelir. Ama yolun üstünde, taşın tam yüzeyine inen bir buz perdesi asılı.
- **Birbirine muhtaç:** kuyunun dibi diken; tek basamak, senden önce gönderdiğin taş. Taşı göndermeden çatının sonu boşluk, çatıya çıkmadan taş işe yaramaz. Çözücü de taş silinince geçemedi.
- **Yanlış deneme öğretir:** taşa binen perdede kazınır, 2 satır aşağıdaki kar basamağına yumuşakça düşer. Taş yoluna devam eder ve **gözünün önünde kuyuda durur**. Yani yanlış deneme taşı zaten göndermiştir.
- **Çözüm:** (1) taşın başında iki kez zıpla (sol → durgun → sağ), taş gitsin; (2) geri dön, bacadan çatıya çık (**baca 3**); (3) buz çatıda koş, çatlak taşlarda durma; (4) kuyuya bırak kendini, taş altında; (5) duvarın altından karşı kıyıya zıpla.
- **Akan hat:** baca → buzda kayış → 6 satır düşüş → taştan sıçrayış: 5,2 sn. Perdede kazınan 5,6-5,8 sn.
- **Ölçü:** kuyuda taşa iniş 12/12 (yalnız sağ basılı koşan da iner); kıyıya tam 7-8/16, zayıf 6/16. Taş solda kalmışken karşıya 400 denemede 0 geçiş; ilk kurulumda sağ duvar 5 kalınlıktaydı ve 2 kestirme çıktı, **6 kalınlık şart**.
- **Kural:** perdenin altı taşın yüzeyiyle bir hizada bitsin. Bir satır açıklık bile bırakma, 14 px gövde geçer.

```
   0         1         2         3         4 
   012345678901234567890123456789012345678901
 0     #####                   ######
 1     #####                   ######
 2     #####                   ######
 3     #####                   ######
 4     #####                   ######
 5     #####                   ######
 6     #####                   ######
 7     #####                   ######
 8     #####                   ######
 9     #####                   ######
10     #####                   ######
11     #####                   ######
12     #####                   ######
13     #####                   ######
14     #####   #IXXIIIIII      ######
15     #####   #     ####      ######
16     #####   # ŵ   ####
17     #####   #     ####
18                   ####            ########
19  PF   ŵ           ####            ########
20 ##############ŴŴŴŴ           |    ########
21 ##############                    ########
22 ###################               ########
23 ###################^^^^^^^^^^^^^^^########
```

### 4. Bayrak ağaçları · "Hangi rüzgârla kalkmalı?" (ters cevap)

- **İlk ipucu:** uçurtmanın yolunda asılı iki horoz; hattın sonunda iskele direği; karşıda, uzak uçta yelkenli taş. Tabela: "Yolda iki kez döner."
- **Birbirine muhtaç:** taşın gelmesi için rüzgâr sola, seni taşıması için sağa esmeli. İkinci dönüşü yalnız uçurtma yaptırır; uçurtmanın sonu da denizdir, taş yoksa inilmez.
- **Yanlış deneme:** "Rüzgâr arkamda olsun" diye başlayan yolun sonunda sol rüzgâra kalır: taş kıpırdamaz, kısa bırakan kumsala düşer ve yürüyerek döner. Sona dek giden denize düşer.
- **Çözüm:** (1) ağacın dibinde rüzgârı **sola** çevir (sağ girişte bir zıplayış): taş yaklaşır; (2) ağaç gövdesinin içinden tırman (**baca 4**, 8 satır); (3) uçurtmaya asıl, iki horoz sol → durgun → sağ yapar; (4) taş altından kalkarken bırak, üstüne in.
- **Akan hat:** baca → uçurtma → kalkan taşın üstü → kıyı: 8-9 sn, hiç durmadan.
- **Ölçü:** bırakış aralığı (c21,5-25,4, dash'li ve dash'siz) tam 9/10, zayıf 8/10. Yanlış başlangıç (iki zıplayış, sonda sol rüzgâr): tam ve zayıf 10'ar denemede 0 geçiş. Horoza **hiç** dokunmadan sağ rüzgârla kalkan denenemedi: robot ağacın tepesinde rüzgârla sahanlığı aştı. Oyuncu da aşabilir; sahanlığı (c11-14) bir iki karo uzat.
- **Hatıra 2:** uçurtma hattında, asılı gövdenin hizasında (r7 c23, denenmedi). Yanlış uçuşta da alınır.
- **Düşman:** kumsalda bir yürüyen `e` (düşene küçük telaş); uçurtma hattının **altında** gezen bir `f`: rüzgâr onu sürüklemez, sen süzülürken üstünden geçersin.

```
   0         1         2         3         4       
   012345678901234567890123456789012345678901234567
 4        #
 5        #
 6        #          ŵ ŵ
 7        #      ü           |
 8        #
 9        #   ####
10        #   ##
11        #   ##
12        #   ##            |              ŴŴŴŴ####
13        #   ##                               ####
14        #   ##                               ####
15        #   ##                               ####
16      ŵ #   ##                               ####
17        #   ##                               ####
18                                             ####
19  P F                                        ####
20 ################################~~~~~~~~~~~~####
21 ################################~~~~~~~~~~~~####
22 ################################~~~~~~~~~~~~####
23 ################################~~~~~~~~~~~~####
```

### 5. Eski hapishane · "Kaçıncı savruluşta bırakmalı?"

- **Nefes yarısı (20-24 sütun, denenmedi):** koğuş koridoru, üç hücre. Karşılıklı olmayan iki ok, `>` ve `<` (iki satır kayık). Hücre bacasıyla üst kata (**baca 5**). Üçüncü hücrenin karanlık ağzı `%` 2 karo yüksek: **gizli pul `$`** orada.
- **İlk ipucu:** avluda bir halat, tam altında horoz. Halata kimse asılmazken horoz kımıldamaz; asılınca her geçişte döner ve karşıdaki taş gider gelir. İzlemek güvenlidir.
- **Birbirine muhtaç:** taşı doğru yere halatın geçişleri getirir, halattan inecek yer de o taştır.
- **Yanlış deneme:** sağ rüzgârda taş kaçmıştır, uzanamazsın. Sol rüzgârda taşa inebilirsin ama karşı rüzgâr çıkış atlayışını kısaltır. İkisi de avlu hendeğine düşürür; bayrak halatın kıyısında, 2 sn.
- **Çözüm:** asıl, say, **rüzgâr durunca** bırak: dash ile yanaşmış taşa, oradan çıkışa. Sayı başlangıca bağlıdır (sağdan gelende 3., durgunda 2., solda 1. sağ savruluş): oyuncu sayıyı değil flamayı okursa hep kazanır.
- **Akan hat:** savrul, savrul, "şimdi", iki sıçrayış.
- **Ölçü:** durgunda taşa tam 13-14/25, zayıf 12/25, hepsinden çıkışa varıldı. Sol rüzgârda çıkış 0, sağda taşa 0. Taşsız doğrudan çıkışa 0/80. En uzun bekleme 7,8 sn (savruluşlar 3 sn arayla).
- **Çıkış rüzgârı hep durgundur**: altıncı parça buna yaslanır.

```
   0         1         2         3         4  
   0123456789012345678901234567890123456789012
 2           #######
 3              ö
 4              ö
 5              ö
 6              ö
 7              ö
 8              ö
 9              ö
10              ö
11              ö
12  P F         ŵ
13 #########               |     ŴŴŴŴ|
14 #########
15 #########
16 #########
17 #########                            ######
18 #########                            ######
19 #########                            ######
20 #########                            ######
21 #########                            ######
22 #########~~~~~~~~~~~~~~~~~~~~~~~~~~~~######
23 #########~~~~~~~~~~~~~~~~~~~~~~~~~~~~######
```

### 6. Dünyanın Sonu Treni · "Kaçan taşa nasıl yetişilir?"

- **Giriş (denenmedi):** istasyon çatısı, **baca 6**, bayrak. Bayrağın yanında g-4'te bir seçim gülü: önceki parçadan rüzgârla dönen onu düzeltebilir.
- **İlk ipucu:** hattın üstünde iki kat yelkenli taş, ikisi de solda bekliyor. Horoz ise trenin yolunun ortasında: ona ancak tren götürür.
- **Birbirine muhtaç:** taşlar ancak tren horozdan geçince kalkar; tren de aynı hızda (4 karo/sn) gittiği için taşlar başının üstünde **durur gibi** görünür. Durgun bir merdivene dönüşen hareketli taşlar parçanın "hah" anıdır.
- **Yanlış deneme:** rüzgâr zaten sağsa taşlar kaçmıştır, tren seni dikenli kayaya götürür. Gözünle izle, atla, bayraktan dene. Rüzgâr solsa horoz durdurur, tren geri döner.
- **Çözüm:** durgunda bin, horozdan sonra alttaki taşa, oradan üsttekine zıpla, kayanın üstündeki tomruğu atla, ormana in.
- **Akan hat:** tren → taş → taş → tomruk → rüzgârı arkana alıp son **baca 7** → meydan kapısı. Şehrin en uzun kesintisiz hattı.
- **Ölçü:** tren güvertesinden alt taşa ilk 1,6 sn'nin her anında; üst taşa hemen zıplayanda 5/5, 1,6 sn bekleyende 0-1/5. Taşlar 1-2 karo ileri kaysa da sürer. Tomruk tam 11/12, zayıf 10/12. Alt taştan kayanın üstünü doğrudan 0/64.
- **Hatıra 3:** tomruğun üstünde (r12), atlayan alır (denenmedi).
- **Düşman:** istasyon çatısında iki yürüyen `e`. Trenin ve taşların hattına düşman koyma.

```
   0         1         2         3         4   
   01234567890123456789012345678901234567890123
14                              #
15               |ŴŴŴŴ                #########
16                          ^^^^^^^^^^#########
17              |ŴŴŴŴ      |###################
18                 ŵ        ###################
19  PF |///                 ###################
20 ########                 ###################
21 ########                 ###################
22 ########~~~~~~~~~~~~~~~~~###################
23 ########~~~~~~~~~~~~~~~~~###################
```

**Parça sonları.** Sol duvarlar ve bacaların dış duvarı en üst satıra çıkar. Parçayı kapatan şey boşluğun genişliğidir: 1 (12 karo + rüzgâr), 2 (taşsız 13 karo), 3 (tepeye dek duvar + diken), 4 (12 karo deniz), 5 (28 karo hendek), 6 (17 karo deniz + dikenli kaya). Kurunca her birinde `--sil=Ŵ` ve `--sil=ŵ` koş.

**Ölçüt sayımı (kâğıt üstünde).** 7 baca. Zamanlama türleri `Ŵ ü ö / X > <` = tam 7; biri düşerse ölçüt kalır, `Ŵ` 28 karo, toplam ~48. `ŵ`, `+` ve `I` sayılmaz: çatlak taşı 5'in altına indirme.

## 4. Meydan yolu · Les Éclaireurs feneri

**Soru:** "Taş nerede durursa kapı açılır?" Fenerin girişi kıyıda değil, **ortada, tepede asılı bir bacadır.** Altında durabileceğin hiçbir şey yok; taşı oraya sen durduracaksın.

Tek bulmaca, üç horoz, aynı satır düzeni iki katta zıt anlama gelir:
- **Alt kat, orta horoz = değme.** Değersen taş seni başladığın yere geri götürür (değmek öldürmez; yalnız taştan denize düşen bayrağa döner).
- **Üst kat, orta horoz = fren.** Bu sefer değmek zorundasın: rüzgâr durur, taş durur.
- **Kafa yoran yer:** taş, sen horoza değince durur. O yüzden taşın **neresinde durduğun**, nerede duracağını belirler. Kuyrukta duran taşı bacanın tam altına getirir (22. sütun); önde duran erken durdurur (26,6. sütun), baca uzakta kalır. Yanlış durduran horoza yeniden zıplar, tur 12 sn'de döner.

**Çözüm:** alt taşa bin, horoza zıpla (sağ) → orta horozun üstünden atla → sağ kaya, 3 karo baca (8 satır) → üst taşa çıkarken horoz rüzgârı sola çevirir → **kuyrukta kal** → orta horoz durdurur → asılı bacadan fenerin tepesine → kapıdan arenaya.

**Ölçü:** alt horozun üstünden 9/12 aralık, zayıf 9/12; kuyrukta duran asılı bacayı tırmandı ve çıkışa **durgun** rüzgârla vardı (sağ kayadan 11,1 sn, zayıf 11,5). Erken duran taştan doğrudan bacaya 2/48: usta kestirmesi, sorun değil.

**Nazar boncuğu `!`:** üst katın sol ucundaki balkonda (r11 c12). Alt taşta beklerken başının üstünde görünür. Yolu bulmacanın tersidir: frene değecekken **üstünden atla**, taş seni sona, balkona götürür. Tam 9/12, zayıf 8/12. Balkondan alt kayaya düşülür, tur baştan başlar (dönüş denenmedi; balkondan aşağı 8 satır, kaya görünür olsun).

**Bayraklar:** girişte ve sağ kayada (c35). Genişlik 52 + varış, 78'in altında. Asılı bacanın çıkışından sonra 16 satır iniş var: arka yüze iki üç basamak koy, kör düşüş kalmasın (denenmedi).

```
   0         1         2         3         4         5 
   0123456789012345678901234567890123456789012345678901
 0                      #
 1                      #
 2                      #
 3                      #
 4                      #   ###################
 5                      #   ###################
 6                      #   #                ##
 7                      #   #                ##
 8                      #   #                ##
 9                                           ##
10                                           ##
11                             ŵ      ŵ      ##
12            ####|             ŴŴŴŴŴŴŴ###   ##
13                                       #   ##
14                                       #   ##
15                                       #   ##
16                ŵ                      #   ##
17                                       #   ##
18                                           ##
19  P F                   ŵ           F      ##
20 ##############ŴŴŴŴŴ               ##################
21 ##############                    ##################
22 ##############~~~~~~~~~~~~~~~~~~~~##################
23 ##############~~~~~~~~~~~~~~~~~~~~##################
```

**Boss.** Kütük Kunduzu kaydı hazır (`charge`, `snare`, öfke `quake`, 4 can, hız 0,95), dokunma. Arena düz ve rüzgârsız; `quake` için sahanlık otomatik gelir. Bayraktan arenaya dek ve arenada `ŵ` yok.

## 5. Kaplama, süs, insanlar, tabelalar

| | `PART_LOOKS` | Süs (`props`; `*` yeni çizim) |
|---|---|---|
| 1 | `marble`, `stone`, `sheet: 'pier'`, tuzlu gri tahta | bollard, barrel, crate; konteyner*, vinç halatı* |
| 2 | `rock`, `snow` ince, mavi-siyah kıyı taşı | cairn, mound; fok*, centolla kafesi* |
| 3 | `granite`, `snow` `capK` 1.6, soğuk mavi | mound, lantern; telesiyej direği*, buz saçağı* |
| 4 | `earth`, `grass`, sararmış rüzgâr otu | reeds, cairn; sola yatık bayrak ağacı*, çit* |
| 5 | `brick`, `stone`, soluk sarı badana, `chip` 1.2 | bench, lantern; hücre kapısı*, demir ranza* |
| 6 | `mossy`, `grass`, `sheet: 'logs'` rayda, sonbahar kızılı lenga | sack, barrel; kesik kütük*, buharlı lokomotif* |
| M | `brick`, `stone`, kırmızı-beyaz-kırmızı kuşak | railing, lantern; karabatak*, fener camı* |

**Çizerden üç istek.**
1. Yelken, üstünde kaya varken katlansın: 27 px'lik direk 3. parçada buz perdesinin içine çizilir ve bulmacayı yalanlar.
2. Havadaki horoz bir şeye bağlı dursun (dal, tel, direk): 4, 5 ve meydanda boşlukta yüzer gibi durur.
3. Bütün bayrak, yelken ve otlar aynı yöne eğilsin. Oyuncu rüzgârı ekranın her yerinden okumalı.

**İnsanlar** (adlar `game`, `lib`, `components` içinde arandı, kullanılmıyor): Evaristo (vinçci, amca; hatıraların yeri) · Ailén (kanal rehberi, genç) · Nahuel (dağ rehberi) · Milagros (uçurtmacı kız) · Mirta (müze bekçisi, teyze; pulu fısıldar) · Tadeo (makinist) · meydanda Delfina (fenerin boyacısı).
Dolu adlar: Eusebio, Graciela, Aníbal, Ramiro, Osvaldo.

**Tabelalar (taslak).**
1. "Horoza değen rüzgârı çevirir. Bazen değmemek gerekir."
2. "Buz seni uzun taşımaz. Horoz sandalın ucunda."
3. "Buzulun altı dar. Yelkenli sığar, yolcu sığmaz."
4. "Bu yolda rüzgâr iki kez döner. Sonunu düşün, öyle kalk."
5. "Asıl, izle, flama düşünce bırak."
6. "Tren ile rüzgâr aynı hızda gider."
M. "Taş, sen horoza değince durur. Nerede durduğuna bak."

**Bilgi önerileri** (yazan bir kez daha doğrulasın): cezaevini mahkûmlar kurdu, 1947'de kapandı, bugün müze · mahkûm treninin hattı 1994'ten beri gezi treni · kunduzlar 1946'da Kanada'dan getirildi, doğal düşmanları yok · Les Éclaireurs sıkça Jules Verne'in feneri sanılır, o başka bir fener (San Juan de Salvamento) · 3 numaralı ulusal yol burada biter.

## 6. Riskler ve motor kusurları

**Motor ve araç kusurları (düzeltmedim).**
1. **Yüzen adada duran 0,27 sn sonra zıplayamaz** (kodda okundu, robotta 0,3 sn ölçüldü). Ada 3 px batınca gövde ortası `W` sayılan ada karosuna girer, `p.swim` doğru olur (`game/sim.ts` 4104), zıplama kulaca döner. `SINK` 1 sn söz veriyor. En küçük örnek: `###+++  ####` / `###WWWWWW###`, adaya çık, 0,4 sn bekle, zıpla. Öneri: `onPlatform` ekseni `f` iken yüzme sayılmasın. Bingöl'ü de ilgilendirir.
2. **Gül 2 ya da 3 satır yukarıdaysa bir tam zıplayış iki adım sayar** (ölçüldü: g-2 iki oyuncuda, g-3 tam oyuncuda). Örnek: `ŵ` zeminin 3 satır üstünde, altında yerinde zıpla. Ya kural kitabına yazılsın ya gül 0,3 sn sağır kalsın.
3. **Son rüzgâr boss arenasına taşınabilir** (kodda okundu): bayrak sağ rüzgârla alınırsa arena da rüzgârlıdır. Meydan durgun bittiği için bizde sorun yok.
4. **Çözücü 260 px'ten uzaktaki taşı durumdan sayar** (kodda okundu): "uzaktaki taşı bekle" dalı budanabilir. 2. ve 4. çekirdekte taş uzaktan gelir; `--parca` yol bulamazsa ilk şüpheli budur.
5. `parca-lab` süre dolunca o ana dek bulduğunu yazmadan ölür (denendi).

**Kapan ve kestirme.**
- 2: `ŵ` sandalın **sol** karosunun üstünde kalsın; ortaya kayarsa "nerede zıplayayım" sorusu kaybolur.
- 3: duvar 6 kalınlık, perde taşla aynı hizada.
- 4: taş iki uçta da `|` ile bitsin; hattın son `|`'si çekilirse dash'siz bırakış uzar.
- 5: taş yolu **5 karo** ve iki uçta `|` olsun (yarım savruluşta 6 karo gider, hep uca yanaşır). Uzatırsan taş ortada kalır, sayma bozulur.
- 6: durgun girişe yaslanır. Seçim gülünü silme: o bayrakta ters rüzgâr saklanırsa kapandır. `verify-respawn` burada zorlar.
- Meydan: alt taşa bindiren horoz taşın ortasının üstünde (c15) olsun; bir sütun soldayken zayıf oyuncu ıskaladı.

**Çözücüyü patlatacak yerler:** meydan (en büyük risk: 200 sn'de bitmedi; boş bir makinede yine uzarsa önce üst taşı 7'den 5 karoya indirip robotla yeniden ölç, sonra sağ kayayı ve çıkış düzlüğünü daralt), 2 (havuzu 6 sütundan geniş yapma), 4 (uçurtma + taş; ilk büyük harita 45 sn'de bitmedi), 5 (halat evresi × rüzgâr; hücreleri bayrakla ayır). 60 sn'yi aşan parçada önce kumsalı ve düz zemini daralt.

**Denenmeyenler:** parçaların öğretme yarıları, bacaların bağlantıları, düşman ve oklar, balkondan dönüş, bütün şehrin süresi (tahmin 100-120 sn).
