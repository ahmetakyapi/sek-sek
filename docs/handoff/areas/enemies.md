# Düşman, engel ve boss turu

Kopya: `/home/user/sek-sek-tur` (d520d68, canlının aynısı). Hiçbir dosyası değişmedi.
Kök: `/tmp/claude-0/s/033278021990/scratchpad/tur/dusman/` (`betik/`, `cikti/`, `goruntu/`). Aşağıdaki yollar bu köke göredir.
Bütün süreler oyun saatidir (sabit adım 1/120 sn), makinenin yükünden etkilenmez.

## Puan: 6,5

| Bölüm | Puan | Neden |
|---|---|---|
| Hareketin okunurluğu | 8,5 | Her düşmanda kırmızı hat, koyu kontur; uyarıda ünlem ve yön oku, sersemlikte yıldız. 166 boss'un ayrı çizimi ve hamle duruşu var. |
| Saldırı öncesi işaret | 7,5 | Gözle okunur: 4729 boss işaretinin en kısası 0,40 sn, ortancası 0,60 sn. Kulakla hiç okunmaz: işaretlerin %1,6'sının kendi sesi var, düşman ve tokmak uyarıları sessiz. |
| Adil çarpışma | 7 | Düşmanda çok iyi (yandan 0,0 px görünmez temas). Boss'ta zayıf: 26 boss'un boş köşesi 8 pikselden uzaktan öldürüyor. |
| Geri doğuş güvenliği | 4 | 108 doğuş noktasında duran yolcu ölüyor; Atina'da 7 saniyede 8 ölüm. |
| Çeşitlilik | 5 | Düşmanların %92'si iki davranış, %95'i oyuncuya tepki vermiyor; 36 şehirde düşman yok. Boss'larda 73/81 il yalnız sekiz klasik hamle. |

Rayman Legends ve Mario Wonder'ın yanında çizim ayakta duruyor; düşman davranışı ve ses işareti geride. Celeste ile kıyasta geri doğuş kuralı eksik
(Celeste'te doğduğun yerde ölmezsin).

## Düşman kartları

Kutu: 43 tür, 58 görüntüde ölçüldü (`goruntu/kutu-dusman.png`, `cikti/kutu-dusman.txt`). "Görünmez temas" = yolcunun kutusu düşmanınkine değdiği anda çizilen
düşmana en yakın pikselin uzaklığı. Bütün türlerde yandan 0,0 px; aşağıdaki sayı üst köşe içindir.

| Tür (harf) | Haber verme | Kutu ve çizim | Ekran dışından | Geri doğunca | Nasıl alt edilir, görünüyor mu | Şehir / adet |
|---|---|---|---|---|---|---|
| Yürüyen `e` | yok, hiç tepki vermez; 30 px/sn gider gelir | 12x10; yılan 4,3, kertenkele 2,7, fare 1,6, öbürleri 1,5'in altında | kovalamaz | **sorun**: 107 doğuş noktasında üstüne yürüyor | üstüne bas ya da dash; İstanbul tabelası, şehir kartı ve takılma ipucu söylüyor | 123 / 397 |
| Uçan `f` | yok; ±4 karo gider gelir, 5 px salınır | 12x8; en çok 0,3 | kovalamaz | yok | üstüne bas ya da dash | 90 / 200 |
| Yarasa `u` | yok; dalga çizer | 12x8; 0,0 | kovalamaz | yok | üstüne bas ya da dash | 8 / 8 |
| Koç `c` | 0,5 sn: geriye yaslanır, ünlem ve yön oku; ses yok | 14x12; 0,0 | yatayda hayır; telefon dikeyde 69 vuruşun 11'inde uyarı kadraj dışında | yok | hücumdan sonra 0,9 sn sersem (yıldız ve `thud`); kartta yalnız "Görünce hücum eder" yazar, basılacağı yazmaz | 7 / 8 |
| Kurbağa, tavşan `h` | 0,4 sn: çöker, ünlem (yön oku yok); ses yok | 12x10; tavşan 1,5, kurbağa 1,3 | hayır (en az 1,86 sn görünür) | yok | üstüne bas; kart söylemez | 3 / 3 |
| Saksağan `j` | 0,5 sn: dikilir, ünlem ve yön oku; ses yok | 12x9; 0,6 | hayır (en az 1,69 sn görünür) | yok | dalıştan sonra 1,4 sn sersem | 1 / 4 (yalnız Ordu) |
| Kirpi `x` | yok; 20 px/sn | 12x9; 0,0 | kovalamaz | 1 noktada | ezilmez; ilk görüşte kart: "üstünden atla" | 5 / 6 |
| Esoli `y` | 0,7 sn: yüzü canavara döner, ünlem ve ok; ses yok | 28x12; 2,7 (yorgun), gezerken 1,1 | hayır: gerçek kamerayla uyarı hep kadrajda, işaretten vuruşa en az 0,79, ortanca 1,19 sn | yok | ezilmez, kaçılır. Gezerken gülümser ve yanakları pembe, ama değmek öldürür | 2 / 5 |
| Pirana `U` | yok; ±2,5 karo | 10x8; 0,0 | kovalamaz | yok | üstüne bas | 3 / 5 |
| Havuz Teyzesi `"` | 0,7 sn "Hı?" balonu, çığlıkta ses, balon ve titreşim | 16x18; 0,6 | havlunun duran yolcuya vurduğu an yakalanamadı: ölçülemedi | yok | sırtı dönükken geç ya da dal; ilk görüşte kart var | 3 / 10 |

## Engel kartları

| Engel | Haber verme | Kutu ve çizim | Ekran dışından | Nasıl aşılır | Şehir / adet |
|---|---|---|---|---|---|
| Ok tuzağı `<` `>` | tuzak görünür, 2,1 sn'de bir atar, ok 92 px/sn (koşudan yavaş). Ses `shoot`, ama bütün haritadan gelir | 6x4 px, çizimle aynı (`goruntu/ok-1.png`) | ok kadraja 0,5 sn'den uzun süre görünerek girer; telefonda ok yaklaşık 9x6 CSS px (`goruntu/okgor-foy.png`) | iki okun arasında geç; ilk görüşte kart | 57 / 288; aynı hatta karşılıklı çift yok (`cikti/karsilikli.txt`) |
| Tokmak `Y` | 0,4 sn titrer, yerde ince kırmızı hat, ünlem; **ses yok** | 14x14 baş, çizimle aynı (`goruntu/tokmak-foy.png`) | başı kadrajın üstünde kalan 2 (telefon, masaüstü), 4 (SE); en uzunu Montevideo 23 karo | vurup kalkınca geç; ilk görüşte kart | 17 / 85 |
| Diken `^` `v` | durağan, kırmızı ve siyah hatlı | çizimin 7 pikseli; yalnız inerken öldürür | hayır | üstünden atla | 161 ve 25 şehir |
| Öldüren su `~` | sivri köpük, koyu renk | yüzeyin 6 px altı | hayır | üstünden atla | 82 |
| Derin su `W` | nefes 6 sn; son 2,5 sn kabarcık kızarır, 3, 2 ve 1 sn kala ses | baş suyun içindeyse | hayır | kıyının dibinden çık | 96 |
| Çatlak taş `X` | çatlak çizimi; basınca 0,42 sn'de çöker, sesi var, 2,6 sn sonra döner | karo | hayır | durmadan geç | 104 / 1537 karo |
| Gelgit `A` | 0,9 sn köpük yanıp söner, yakındaysan ses | karo | hayır | saatini kolla | 13 |
| Donan su `Z` | 0,7 sn çatlar | karo | hayır | kıyıya yakın dur | 11 |
| Ritim taşı `{` `}` | 0,45 sn yanıp söner, vuruş sesi | karo | hayır | öbürüne zıpla | 70 |
| Yüzen ada `+` | basınca 11 px/sn batar | karo | hayır | kısa bas | 8 |

Oyunda "düşen taş" adında ayrı bir engel yok; en yakını çatlak taş ve boss yağmuru.

## Boss hamle kartları

Ölçü: 166 boss, her biri 2 x 40 sn, 4729 işaret, 2130 yorgunluk penceresi (`betik/hamlekart.ts`, `cikti/hamleozet.txt`). İşaretlerin görüntüsü tek föyde:
`goruntu/hamle-foy.png` (telefon yatay, kutular üstünde). Yüz hattı ve kırmızı öfke işareti hepsinde var.
"Yer işareti": tehlikenin nereye geleceğini yerde gösteren çizim. "İşarette ses": işaret başlarken ya da sürerken hamlenin kendi sesi çıkıyor mu; atılış, savurma,
ezme, çatlayan yer, kıskaç ve ralli vuruş anında ses verir ama işarette sessizdir (`game/boss.ts` 1679, 1737, 1785, 1810). Şehir sayısı öfke evresini de kapsar.

| Hamle | İlk işaret (sn, en az) | Zincirde en kısa | Yer işareti | İşarette ses | Nasıl alt edilir | Şehir |
|---|---|---|---|---|---|---|
| Toslama `charge` | 0,76 | 0,50 | **yok**, yalnız duruş | yok | üstünden atla; pencere 1,6 ile 1,8 sn, uzakta biterse yetişilmez | 72 |
| Sıçrama `hop` | 0,60 | 0,42 | kalkıştan sonra iniş halkası | yok | altından kaç | 74 |
| Atış `throw` | 0,60 | 0,40 | halka, kavis noktaları | yok | halkadan çekil | 65 |
| Dalış `dive` | 0,70 | 0,50 | yalnız gölge; Ağrı'nın karında karşıtlığı 1,9 (`goruntu/golge-agri.png`) | yok | gölgeden çekil | 43 |
| Yağmur `rain` | 0,81 | 0,55 | ışık sütunu, aşağı ok, halka | yok | sütunların arası | 33 |
| Yer dalgası `sweep` | 0,76 | 0,50 | iki yana kayan oklar, ışıklı hat | yok | zıpla | 31 |
| Yelpaze `volley` | 0,70 | 0,50 | üç halka | yok | halkaların arası | 26 |
| Yeraltı `burrow` | 0,91 | - | kabaran toprak, taşlar | yok | kabartıdan çekil | 24 |
| Savurma `swipe` | 0,84 | 0,53 | kırmızı şerit ve şevron | yok | şeritten çık | 19 |
| Ezme `crush` | 0,99 | - | çatlayan şerit, halka | yok | şeritten çık | 15 |
| Atılış `lunge` | 1,04 | 0,57 | halka | yok | halkadan çekil | 15 |
| Yardımcılar `summon` | 3,13 | - | kıvılcım ve yön okları | var | üstlerine bas ya da atla | 14 |
| İkizler `decoy` | 0,95 | - | üç halka, gerçeğin gölgesi | yok; üçe ayrılırken çan | gölgelinin üstüne bas; "Gölgesi Olana Bas!" | 11 |
| Çatlayan yer `quake` | 0,96 | 0,70 | çatlayan parça, halka | yok | parçadan çık | 11 |
| Işınlanma `teleport` | 0,81 | 0,50 | iniş halkası | yok | halkadan çekil | 11 |
| Çekim `pull` | 0,94 | 0,47 | yalnız ısırıkta şerit | yok | ters yöne koş | 10 |
| Kıskaç `squeeze` | 1,05 | 0,84 | iki uçta perde | yok | alçakta zıpla, yüksekte dur | 10 |
| Kalkan `shield` | 0,91 | 0,70 | yanan plaka, "Plakaya Bas!" | var | plakaya bas | 7 |
| Halat `skip` | 1,19 | - | halatın kendisi | vuruştan 0,3 sn önce var | inerken zıpla | 3 |
| Gölge `shadow` | 1,12 | - | iz | var | durma | 3 |
| Kapan `snare` | 1,86 | 0,84 | kapan ve halka | kapan kurulurken var | kapanın yanında dur, sonra kaç | 3 |
| Ralli `rally` | 0,85 | 0,58 | topun çıkacağı halka ve yön okları | yok | dash ile geri sektir | 3 |

Tanışma tek kaynaktan değil: her hamlenin ilk karşılaşmada kartı var (`game/tips.ts` 93, `BOSS_TIPS`).

Alt etme anı her boss'ta görünür: "Şimdi Bas!" etiketi, eriyen süre çubuğu, son çeyrekte kızarır, kalpler başın üstünde.

**Kadraj.** Gerçek kamera adımıyla 785 işaret (`cikti/bosskadraj.txt`): iPhone yatay ve masaüstünde kadraj dışında geçen süre %0,0; SE yatay %1,0; iPad yatay
%1,8; iPad dikey %7,6; telefon dikey %14,4 (iOS uygulaması iPhone'da yatay kilitli, dikey yalnız tarayıcıda).

**Kutu.** 166 boss x 4 durum (`cikti/kutu-boss-*.txt`, en kötü 15'i `goruntu/kutu-boss.png`): boş köşeden temas 127 boss'ta 2 px, 84'te 4 px, 45'te 6 px,
26'da 8 px üstünde. Canlı oyunda iki örnek: `goruntu/boss-kose-foy.png` (Meksiko, Jaipur; bir adım sonra `dead: true`).

## Uzun boss'lar: beklemek mi, dövüşmek mi?

Karnedeki sayı dövüşün uzunluğu değil: insan hızındaki botun **ölüp yeniden denediği süre de içinde** (`BOSS_TIME`, `game/medals.ts` 143. satır).
44 saniyeyi aşan 16 boss'ta aynı bot evrelere bölündü (`betik/boss-sure.ts`, `cikti/boss-sure.txt`, `cikti/pencere.txt`). Benim koşumda Bayburt 76, Balıkesir 64, Kastamonu 65
saniye çıktı (karne 60, 51, 50): bot arada ölünce toplam oynuyor, bu da sayının dövüş süresi olmadığını ayrıca gösterir.

- Toplam 865 sn'nin 282 sn'si (%33) önceki denemeler.
- Kazanan denemeler toplam 582 sn: işaret %25, saldırı %32, yürüme %12, yorgunluk %16, sarsılma %9, giriş %4.
- Kaçan pencereler çıkınca net dövüş hepsinde 24 ile 35 sn. Hedef olan 45 sn'nin altında.

| Boss | Karne | Nedeni |
|---|---|---|
| Ağrı | 64 | **beklemek**: 11 pencerenin 6'sı kaçtı; son canda her toslama 157-276 px uzakta bitti |
| Bayburt | 60 | **beklemek** (10 pencerenin 5'i kaçtı) ve bir ölüm |
| Tunceli, Niğde | 52, 46 | birer kaçan toslama penceresi ve ölümler |
| San Francisco, Trabzon, Ordu | 51, 47, 54 | birer kaçan pencere, ikişer ölüm |
| Iğdır, Chicago, New Orleans, Balıkesir, Kastamonu, Buenos Aires, Elazığ, Sinop, Tiflis | 44-54 | **yeniden deneme**: son deneme 24-35 sn, kaçan pencere yok |

Yetişme sınırı fizikte ölçüldü (`cikti/erisim.txt`, arena 336 px, tepki 0,25 sn, pencere 1,6 sn): yalnız koşarak 120 px, bir dash'le 150 px, üst üste dash'le 174 px.
Toslama pencerelerinin %38'i (11/29) bu yüzden boşa gidiyor; öbür hamlelerde kaçan pay %8 (8/117).

Çare denemesi (dışarıdan yönetilen dünya, `betik/boss-care.ts`, `cikti/boss-care.txt`): toslamadan sonra yorgunluk, yolcunun boss'a uzaklığı 96 pikseli geçince her
100 px için 1 sn uzuyor (en çok 1,2 sn).

| Boss | Bugün | Uzayan pencereyle | Kaçan pencere |
|---|---|---|---|
| Ağrı | 64,5 sn | **34,6 sn** | 6 → 0 |
| Bayburt | 76,3 sn (kazanan deneme 58,1) | **45,7 sn** (kazanan deneme 33,3) | 5 → 0 |
@@CARE@@

## Birbirine fazla benzeyenler

- **Düşman:** yürüyen ile kirpi aynı devriye (fark yalnız ezilmesi). Uçan, yarasa ve pirana aynı gidiş geliş. Oyuncuya tepki veren beş davranış 646 düşmanın
  30'u (%4,6) ve 13 şehirde; dünya defterlerinde 85 şehrin yalnız 3'ünde (Budapeşte, Reykjavik, Honolulu).
- **Boss:** Chicago ile New Orleans aynı dövüş (aynı üç hamle, 5 can, 30x22 kutu; botun bütün pencereleri piksel piksel aynı). 14 boss toslama + sıçrama + atış
  taşıyor: Diyarbakır, Rize, Tokat, Afyon, Bingöl, Kütahya, Isparta, Erzincan, Tekirdağ, Niğde, Osmaniye, Kırıkkale, New York, Kyoto.

## Çizimi hazır, haritada olmayanlar

Tavşan, Kanada Kazı, Kızıl Kardinal, Tilki, Bambu Faresi, Misk Kedisi, Yılanbaş Balığı. Yedisi de kayıtlı; o şehirlerin haritasında düşman harfi olmadığı için hiç görünmüyorlar.

Davranış ile hayvan bugün koda bağlı (`game/art.ts` 19842, `enemySpecies`): hücum hep koç, dalış hep saksağan, sıçrama hep kurbağa ya da tavşan. Oysa çizim
sarmalayıcısı duruşu davranıştan alıyor, hayvandan değil. Eşleme değişince **yeni çizim gerekmeden** çalışıyor: `goruntu/oneri-foy.png` (hücum eden domuz, keçi ve kaz; dalan
martı, güvercin ve kuzgun; sıçrayan tilki, sincap ve tavşan). Bu birleşimlerin kutusu da ölçüldü (`cikti/kutu-oneri.txt`): yandan hepsi 0,0 px, köşeden 14 birleşimin
hepsi en çok 1,5 px; yalnız hücum eden kertenkele 3,9 px (kutunun içi boş kalıyor), o yüzden önerilmiyor.

## Hangi şehre hangi düşman (36 boş şehir)

Dost hayvan ve boss ile aynı tür olan elendi. "Hazır": haritaya harf koymak yeter. "Eşleme": `enemySpecies` şehre göre tür döndürmeli.

| Şehir | Öneri | Neden yakışır | Durum |
|---|---|---|---|
| Elazığ | yarasa `u` | Buzluk Mağarası | hazır |
| Gümüşhane | yarasa `u` | Karaca Mağarası, maden | hazır |
| Manisa | eşek arısı `f`, kertenkele `e` | Sultaniye bağları, Sart kalıntıları | hazır |
| Bolu | domuz `c` | Abant ormanı | eşleme |
| Tunceli | kuzgun `j` | Munzur kayalıkları (dağ keçisi boss, düşman olmaz) | eşleme |
| Edinburgh | tavşan `h`, tilki `e` | beyaz İskoç dağ tavşanı | eşleme |
| Kopenhag | sincap `h` | parkların kızıl sincabı | eşleme |
| Sevilla | güvercin `j`, arı `f` | María Luisa Parkı'nın güvercinleri, portakal çiçeği | eşleme |
| Krakov | güvercin `j`, tilki `e` | Rynek güvercinleri: efsanede büyülenmiş şövalyeler | eşleme |
| Floransa | domuz `c` | Il Porcellino çeşmesi | eşleme |
| Salzburg | keçi `c` | Gaisberg, "Keçi Dağı" | eşleme |
| Bergen | martı `j` | balık pazarında balık kapan martı | eşleme |
| Porto | martı `j`, fare `e` | Ribeira rıhtımı, şarap mahzeni | eşleme |
| Zürih | saksağan `j` | davranış zaten onun için yazılmış | hazır |
| Pisa | domuz `c`, güvercin `f` | San Rossore ormanı | eşleme |
| Dublin | tilki `h`, martı `j` | şehir tilkisi, Howth limanı | eşleme |
| New Orleans | kurbağa `h`, sivrisinek `f` | bayu | hazır |
| Québec | tavşan `h`, kardinal `f` | karda beyaz tavşan (kayıtta hazır, haritada yok) | hazır |
| Cartagena | yengeç `e`, sivrisinek `f` | mavi kara yengeci; kayıtlı maymun yerine (pamuk başlı tamarin tehlike altında) | kayıt |
| Valparaíso | martı `j` | liman | eşleme |
| Montevideo | kokarca `x` | Uruguay kokarcası; "dokunma" kendiliğinden anlaşılır, ezilmezliği doğal | eşleme |
| Oaxaca | akrep `e`, çekirge `h` | chapulín Oaxaca'nın simgesi | çekirge için yeni çizim |
| Vancouver | kuzgun `j` | her akşam şehri geçen karga sürüsü | eşleme |
| Kito | sincap `h`, meyve yarasası `u` | bulut ormanı | eşleme |
| Toronto | Kanada Kazı `c` | parkta insan kovalayan kaz: komik ve gerçek | eşleme |
| Houston | sivrisinek `f`, armadillo `x` | bayou; Teksas'ın simge hayvanı | armadillo için yeni çizim |
| Hanoi | yılanbaş balığı `U` | gölün kendi balığı; çizimi hazır, yalnız Siem Reap'e bağlı | eşleme |
| Dubai | akrep `e`, martı `j` | çöl akrebi, Dubai Koyu'nun martısı | eşleme (akrep hazır) |
| Şanghay | yengeç `e`, martı `j` | tüylü yengeç, Bund | eşleme |
| Varanasi | keçi `c`, güvercin `j` | gat basamaklarının keçileri (kayıtlı maymun boss ile aynı tür) | kayıt |
| Taipei | saksağan `j` | mavi saksağan ulusal kuş | hazır |
| Bakü | martı `j`, yılan `e` | Hazar martısı | eşleme |
| Kanazawa | tilki `h` | karda fare avlar gibi sıçrar | eşleme |
| Chongqing | bambu faresi `e`, saksağan `j` | bambu yamaçları | hazır |
| Yogyakarta | misk kedisi `h` | kahve bahçesinin luwakı | eşleme |
| Tiflis | keçi `c`, saksağan `j` | Kafkas dağ keçisi | eşleme |

Doz: şehir başına 3 ile 5 düşman, en az biri tepki veren. Bayrağa en az 6 karo uzak. Zorluk zaten yüksek olan parçaya değil, nefes payı olan düzlüğe.
On yeni şehirle çakışma: Agra'nın fili, Harbin'in ejderi ve Oslo'nun trolü bu listede yok.

## Bulgular ve kanıtları

1. **Geri doğuş döngüsü** (kritik). `cikti/dogus-*.txt`: 2229 doğuş noktası x 3 saat, 8 sn kıpırdamadan. 108 nokta, 60 şehir; hepsi yürüyen düşman.
   0,5 sn altı 1, 1 sn altı 5, 1,5 sn altı 12, 2 sn altı 23. Canlıda: Atina 2. bayrak 7,0 sn'de 8 ölüm (`goruntu/dongu-atina-*.png`), İsfahan ilk bayrak 4,8 sn'de 3 ölüm.
   İleri basılı doğan yolcu 40 şehirde 68 noktada 1,2 sn içinde ölüyor (`cikti/dogus-sag.txt`).
   Kurtulma payı (`cikti/dogus-kacis.txt`, doğduktan sonra tek hamle, 2 sn yaşa): Atina'da 0,2 sn'den geç basılan hiçbir tuş kurtarmıyor (insan tepkisi yaklaşık 0,25 sn), yani ancak
   doğmadan önce basılı tutan çıkıyor. İsfahan 1. bayrakta tersine ilk 0,1 sn'de basan ölüyor, 0,2 sn'den sonra yalnız zıplama kurtarıyor; Dubrovnik 17. bayrakta yalnız durduğu yerde zıplama.
   Çare denemesi (`cikti/dogus-care.txt`): yalnız yönü çevirmek 1,5 sn altını 12'den 0'a indiriyor (en kısa 1,89); devriye bayrağın 2,5 karosuna girmezse 108'den 0'a, 20 sn boyunca;
   1 sn'lik dokunulmazlık tek başına yetmiyor (107 nokta kalıyor).
   Yan etki (`cikti/dogus-titreme.txt`): 123 düşmanın 120'si rahat geziyor; üçü dar yerde sıkışıp sık dönüyor (Dubrovnik 508, Katmandu 726, İsfahan 33. sütundaki düşman). Bu üçünün harfi
   haritada başka yere taşınmalı.
2. **Ok sesi** (orta). `cikti/oksesi.txt`: 23 şehirde duyulan ok seslerinin %2,2'si görünen tuzaktan. Canlı Petra: 4,6 sn'de 61 çağrı, ekranda 0 tuzak (`cikti/ses.txt`).
   Aynı efekt 60 ms'de bire süzüldüğü için kulağa saniyede yaklaşık 4 geliyor. Efekt hattı müziği 0,7'ye kısıyor, örneklerin yarısından çoğunda kısık.
3. **Boss köşesi** (orta). Yukarıda. Çare (`cikti/kutu-care.txt`): gövde iki parçaya bölününce 8 px üstü 26'dan 0'a, 4 px üstü 84'ten 8'e.
4. **Yetişilmeyen pencere** (orta). Yukarıda.
5. **Sessiz uyarı** (orta). `cikti/uyarises.txt`: 186 düşman uyarısının hiçbirinde ses olayı yok; tokmak 6 sn boyunca sessiz. Boss işaretlerinin %98,4'ü sessiz.
6. **Düşman çeşitliliği** (orta) ve 7. **tekrarlayan boss** (orta). Yukarıda.
8. Düşükler: dikey kadraj, Esoli'nin yüzü, kartlarda "üstüne bas" eksikliği, karda dalış gölgesi, `BOSS_TIME` içinde ölümler.
   Dikkat: madalya, kayıtlı en iyi süreden her açılışta yeniden hesaplanıyor (`components/medal`, `lib/profileServer.ts` 83). `BOSS_TIME` küçültülürse altın eşiği
   sıkılaşır ve kazanılmış altın düşer. Bu yüzden sayı küçültülmemeli; karneye ayrı bir "net dövüş" sütunu eklenmeli.

## Sağlam çıkanlar

- `verify-enemies` Kırklareli (yalnız 3 numaralı tohum): tam ve zayıf oyuncu 6/6 parça, 0 ölüm, 8 dar pencere (`cikti/ve-kirklareli.txt`). Nevşehir 110 sn'de bitmedi, sonuç yok.
- Aynı hatta karşılıklı ok tuzağı yok.
- Hiçbir doğuş noktasında ok ya da tokmak ölümü yok.
- Boss işareti hiçbir yatay telefonda kadraj dışında başlamıyor.

## Denenmeyenler

- Havuz Teyzesi'nin havlusunun kaçınma payı ölçülemedi. Boss arenasında geri doğuş denenmedi (deneme boss kapalıyken yapıldı).
- Önerilen tür ve davranış birleşimlerinin zorluğu (haritaya konup oynanmadı). Co-op ve Çifte Boss Rush'ta iki boss'un işaretleri.
- Pencere uzatma ve köşe kırpma dışarıdan denendi; oyunun kendi testleriyle koşulmadı.

## Yalnız gerçek iPhone'da anlaşılacaklar

- Ok 9x6 CSS px (yaklaşık 1,5 x 1 mm): hareket hâlinde, güneş altında seçiliyor mu.
- Ok ve boss sesleri telefon hoparlöründe ve sessiz tuşta; müziğin kısılması kulağı yoruyor mu.
- 0,40 ile 0,50 sn'lik zincir işaretlerine dokunmatikte tepki; başparmak boss'u örtüyor mu.
- Teyze çığlığında titreşim.
- iPad dikeyde boss toslaması kadraj dışından geliyor mu.

## Alan dışında görülenler

- Dost hayvan adı: Québec ve Taipei kartında "Kangal", Bakü'de "Deniz Aslanı" yazıyor (`game/art.ts` 19867, `FRIEND_NAMES` yalnız Sakarya'yı taşıyor). Kızak köpeği, Formosa köpeği ve
  Hazar foku doğru olur.
- Kalkan hamlesinde "Plakaya Bas!" etiketinin üstündeki kalpler telefonda kadrajın tepesinde kesiliyor (`goruntu/boss-krakov-1.png`); kamera donmuşken çekildi, akarken bakılmadı.

## Hafızadan kullanılan bilgi

- Kullanıcı karşılıklı iki ok tuzağını sevmiyor (`feedback_cok_zor`): sayıldı, çift yok.
- Her alan için 9,5 hedefi (`project_on_uzerinden_on_turlari`).
