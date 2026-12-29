# Sek-Sek proje hafızası

## Oyuncunun öncelikleri

- Mobil ve web eşit önemde. Ana eylem ilk bakışta bulunmalı. Bilgi, kararın verildiği yere yakın durmalı. Uzun açıklamalar ikincil alanda kalmalı.
- Şehir ve yolcu kimliği görsel olarak okunmalı. Hareket seçim, hız, temas, tehlike ve ödülü anlatmalı. Düşük hareket ayarı açıkken oyun bilgisi kaybolmamalı.
- Düğme yaptığı işi söyler. Misafir kaydı cihazdadır. Bulut durumu yalnız doğrulanmış sonuca dayanır. Giriş işlemiyle ilgili güvenlik vaadi kullanma.
- Terimleri ekranlar arasında koru. Günlük Meydan Okuma bir şehir koşusu, Günün Mücadelesi ayrı bir parkurdur. Menüde Mağaza, Skorlar ve Defter sözcükleri kullanılır.
- Düşüldüğünde can kaybettiren boşluğa yön oku veya yatay ışık şeridi koyma. İki duvarın kenarını ayrı yükseklikte aydınlat. Diken ucunu gerçek hasar çizgisiyle hizala.
- Manzara ve karakterlerde yağlıboya ve guaj dokusunu, sıcak kenar ışığını ve serin gölgeyi koru. Kıyafetler, saç ve ayırt edici eşya portre, tam boy çizim ve koşuda eşleşmeli. Oynanan karakterin boyu 31, şehir insanının 27 dünya pikseli. Dar ekranda odak noktasını şehir başına kontrol et.
- Aynı eylemin rengi ekrana göre değişmez. Gece laciverti yüzeylerde altın ana eylem, turkuaz seçim ve tamamlanma, açık mavi gezinme, mercan kayıp onayı içindir.
- Türkiye ve yurt dışı defterlerinde eski basılı harita görünümünü koru. Kâğıt, toprak, yeşil, açık su, kiremit yol ve sarı işaret kullan. Haritayı maviye boyama. Coğrafyayı il sınırları, akarsu, göl ve yer şekilleriyle göster. Süs eklemek yerine seçilen durağı okunur tut.
- Harita ve şehir kararı sırasında başlık, fotoğraf, pul ve seçili durak birlikte değişir. Yeni fotoğraf yüklenirken son manzara görünür kalır.
- Ana menü geniş ekranda alanı dengeli kullanır. Sol sütun ekranın hem enine hem boyuna göre büyür. Sağdaki seyir terasında seçili yolcu, plaka ve şehrin hatırası yer alır. İstanbul kapağı yolcuyu içerir. Dikey telefonda üstteki manzarayı ve yüzü koru.
- Modlar ekranında her aile kendi boyalı simgesiyle tanınır. Zorluk ve kilit koşulu yazıyla da belirtilir. Ana eylemler ve etkin seçimler Modlar, Ayarlar ve Mola'da aynı renkleri kullanır.
- Hatıra resmi `keepsakeArt(level.city)` ile alınır. Parkur kimliği şehirden farklı olabilir. Menü ve oyun aynı resmi kullanır, çevrimdışı yedeği `drawKeepsake` çizer.
- Boss adı her defterde çizime ve şehre uyan kısa bir unvan ya da metafor olmalı. TR ve EN adlarında kişi adı kullanma. Portre ve oyun içi silüet aynı karakteri anlatmalı.

- Şehirler aynı hissettirmez (18 Aralık 2026, kullanıcı): şehirde ilerledikçe her parça başka bir fikir, ritim ve ayrıntı getirir; her bölüm Çok Zor ve kendine has zamanlama işiyle hem zorlar hem keyif verir. Kaplama ve süs oyun boyunca tekrarlanmaz, mümkünse şehir içinde parçadan parçaya değişir.
- Yurt dışı şehir adları Türkçe metinde de İngilizce yazılır (29 Aralık 2026, kullanıcı: "hep İngilizce yazsın şehir isimleri"; Valencia, Beijing, Rome); ülke adları Türkçe kalır. Defter planı, bölüm kaydı ve İngilizce kayıt aynı adı taşır (`tests/books.test.ts`).
- **Yüz hep oyuncuya biraz dönük (23 Aralık 2026, kullanıcı).** Sert yan profil ve uzun burun istenmiyor; dans pozunda kol halka gibi katlanmaz, el omuza yapışmaz.
- **Ters yerçekimi ve küçülme çok beğenildi (23 Aralık 2026, kullanıcı).** Yeni hâl mekanikleri de böyle olsun: ne olacağı önceden görünür, kadraj sakin, yazı yolcunun yanında.
- **Dans tuşu ve hareketler (23 Aralık 2026, kullanıcı).** Oyunda dans tuşu her basışta başka dansa geçer, dans şarkısı çalar. Hareket ve kıyafet işi yan, ön, arka ve dans
  duruşlarının hepsine büyük boyda bakılmadan bitmiş sayılmaz (`motion.cjs --ne=set` ve `--ne=arka`). Metinde başka oyunun adı geçmez.
- **Kamera sıradaki adımı göstermeli (23 Aralık 2026, kullanıcı).** Düşülecek ve geçilecek yer kadrajda ya da kenarda işaretli olmalı; yoksa engel haksız gelir.
- **Bulmaca kaçılarak geçilmez (23 Aralık 2026).** Kilit mekaniği haritadan silip çözücüyü koş: yine geçiyorsa kestirme vardır (Montreal'de donmadan yüzerek geçiliyordu).
- Küçük düzeltmeler büyük dalgayı (yeni şehirler) beklemeden yayınlanır (23 Aralık 2026, kullanıcı).

## Tekrar karşılaşılabilecek durumlar

- Türkiye rota sırası plaka sırası değildir. `LEVELS` Türkiye, `WORLD_BOOKS` diğer bölgeler, `ALL_LEVELS` ortak sayımlar içindir. Başarı ve kilit koşulunda hangi dizinin geçerli olduğunu kontrol et.
- Yolcunun görünüm havuzu ve sahiplik anahtarı farklı amaçlar taşır. Özel parçanın uygunluğu havuzdan, ödeme ve kayıt ilgili yolcudan gelir. Deneme veya öneri kaydı değiştirmez.
- Grafik tercihi (`auto`, `smooth`, `rich`) cihazda kalır. Görsel ayrıntı azaldığında fizik, vuruş işareti ve güvenli iniş okunurluğu korunur.
- Yetenek Parkurları baştan açıktır. Havadaki ek zıplama veya ikinci Dash yalnız ilgili parkurda çalışır. Yurt dışı Öfke Parkurlarında da görünüş şehrini bitirme koşulu vardır.
- Oyun ve fotoğraf saniyede 30 çizimle sınırlı menülerden ayrı ölçülür. Oyun simülasyonu 1/120 saniyelik sabit adımla çalışır. Saldırının hedefini simülasyon belirler, görsel işaret aynı veriyi okur.
- Yakınlaştırmayı oyun alanındaki `touch-action` ile yönet. Belgede art arda gelen `touchend` olaylarını iptal etmek zıplamanın hemen ardından Mola'ya veya başka bir düğmeye basılmasını engeller.
- Uçurtma ve ince platformlarda iki kare arasında basılıp bırakılan iniş tuşunu da dene. Yeni tuş ataması, Co-op ve Yan Yana Yarış aynı davranışı vermeli.

- **iOS ana ekran uygulaması altta bant (20 Aralık 2026, iPhone 16 Pro Max yatay).** iOS 26 uygulamayı bazen bir durum çubuğu boyu kısa
  başlatıyor; bant sayfanın boyayamadığı alan. Kökü ekran ölçüsüne uzatmak (19 Aralık denemesi) alt sırayı bandın altında kestirdi.
  Kural: kök yalnız ölçülen alanı doldurur (`lib/appHeight.ts`), ana ekranda belge `100lvh` (iOS'u tam boya büyütmeye iter). Cihazda doğrula.
- **Ana ekran ikonu (20 Aralık 2026, kullanıcı: mağaza oyunlarının yanında "görselleri iyileştirelim").** Yakın plan yolcu portresi +
  İstanbul akşamı (`scripts/art/emblem.ts` `drawEmblem`). iOS ana ekrandaki ikonu yeniden eklemeden yenilemez.

- **Sıcak yola yeni karo eklerken (23 Aralık 2026).** `isSolid` ve `tile` adım başına yüzlerce kez çağrılır; başka modülden gelen karo sabitini orada koşulsuz okumak
  Vitest'te çözücüyü iki kat yavaşlattı. Karşılaştırmayı mekaniğin varlığına bağla (`if (this.duzenek) …`). Yavaş test muhafızı düşünce önce `HEAD` ile yan yana ölç.

## Araçlar ve paralel çalışma (18 Aralık 2026 dalgasından)

- Yerel makine 10 çekirdek ve ortak (bulut kabı daha az). On şehir ajanı JOBS'suz koşunca yük 35'e çıktı, şehir başına `verify-all` ~25 dk sürdü. Ajan başına `JOBS=2`, aynı anda en çok çekirdek - 1 çözücü koşan ajan (bulutta 3); her çözücü betiği `run.mjs` ile sıraya girer (23 Aralık 2026); koşucular yükü okur, takılan adım `ADIM_SURE` sonunda TIMEOUT olur (`.claude/rules/verification.md`).
- Şehir yazarken her turda `city-quick` (tasarım denetimi ve benzerlik dahil), kanıt için `verify-all <id>`. Deneme-yanılma tuzakları (bayrak yeri, çatlak taş + diken, sarkaç + `M`, kopya parça) artık saniyede söylenir.
- Birden çok şehir iskeleti `new-city.ts --toplu`. Ortak dosyayı betikle baştan yazma, kullanılmayan değişken bırakma: ikisi de başka ajanların işini bozdu.
- Karakter "kâğıt gibi" şikâyetinin kökü yatay ezmeydi (21 Aralık 2026). Çözüm çizimin yüzeyinde dönmesi (`game/yawWarp.ts`); ezmeyi azaltmak ya da ayrı ön görünüş eklemek yetmemişti. Poz işine başlamadan `scripts/art/motion.cjs` şeridine bak: tek pozluk föy geçiş hatasını göstermez.
- Kullanıcı günlük içerik hemen bitmesin istiyor (21 Aralık 2026). Elle harita çizmek yerine kanıtlı parçaları diken üretici: her gün üç yeni parkur, bakım yok.
- Kamera bacada zaten yumuşak (21 Aralık 2026, izle ölçüldü): duvardan duvara sekerken ayrı kural denemesi kazanç vermedi, geri alındı.
- Bir muhafız test yazınca bir kez bilerek bozup kırmızı gördüğünü doğrula: "ok tuzakları aynı hizada" testi ok tuzağı katı karo olduğu için hiçbir şey yakalamıyordu.

## 22-23 Aralık 2026 dalgası (on dünya şehri, yolcu çizimi, performans)

- Kullanıcı yolcunun ön yüzünün yan profil kalitesinde ve aynı dilde olmasını istiyor; ikisi de "çok daha kusursuz". Yüz değişince ön, yan ve
  geçiş açılarına aynı föyde bak.
- Yeni hâller (ters yerçekimi, küçülme, kutup) bir oyuncuya aittir. Eşi getiren, kurtaran ya da ipten çeken her yol aynı hâli taşımalı
  (`World.joinAt`); toplanan her şey iki oyuncuya da bakmalı. Kod incelemesi bunu buldu, tek kişilik botlar göremez.
- Bot boyunu yolla birlikte izlemez: küçük ve büyük geçilen iki yol aynı karodan geçerse şaşırıp takılır. Yolları birer karo ayır.
- Çözücü önbelleği boşken `verify-enemies` bir Çok Zor şehirde 20 dakikayı aşabilir: `TOHUM=31|7|19` ile tohumları yan yana koş.
- Geç yüklenen ekranı tarayıcıda, açılıştan sonra gelen bütün `.js` isteklerini keserek dene: parça adları tahmin edildiği gibi çıkmıyor.
- Kullanıcı "kusursuz olana kadar oyna, puanla, düzelt, yayınla" döngüsünü istiyor. Föyler `scripts/autoplay.ts` ile üç boyda (yatay, `--dikey`,
  `--masaustu`): yatayda temiz görünen kart ve söz çakışması dikeyde çıktı.
- `audit-menus.cjs` varsayılan kapısı 3000'dir; geliştirme sunucusu başka kapıdaysa `PORT=` ver. "Execution context was destroyed" çoğu kez boş kapıdır.

## 24 Aralık 2026: bütün oyunun puanlanması

- Kullanıcı "her şeyi tara, puan ver, sonra 10 seviyesine getir" istedi. En düşük puanlar tek tek işlerden değil farktan çıktı: aynı oyunda 105
  şehir boyalı manzaralı, 61'i değildi; lamba ve ağaçlar 136 şehirde pikseldi. Yeni bir görünüm bütün şehirlere yayılmadan bitmiş sayılmaz
  (`tests/cityLook.test.ts` resim, kart, lamba ve ağacı denetler).
- Manzara `scripts/art/scenery.cjs` ile üretilir. Döşeme ekleri tek şeritte birleşip bir kez gölge almalı; ayrı gölgelenince dikey çizgi çıkıyor.
- Ağaç tacını üst üste dairelerle çizme, balon gibi duruyor; `marketArt.ts` `leafCrown` fırçası kullanılır.
- Gri taşlı şehirde manzarayı soldurma: orada ayrımı renk yapar (`backdropHaze` `hue`).
- Fizik payı eklemek (duvar payı, dash'i kesen zıplama) 166 şehri birden değiştirir: menzili eski motorla yan yana ölç, bütün şehirleri baştan arka planda tara
  (`verify-all` `ADIMLAR=LEVELS,RESPAWN,BOSS ADIM_SURE=3600`; iki koşu listenin iki ucundan), bu sürede yalnız arayüz ve belge yaz.
- Oyuncuya iyilik gibi duran pay ters tepebilir (boss'un zararsız başlangıcı): `bossbot` tek tohumla düşünce tohumu değiştirme, eski motorla 40 tohumda karşılaştırıp nedeni bul.
- Haritada anahtarı atlayıp aşağı inen oyuncu geri çıkabilmeli: Edinburgh'daki kilit yayındaydı, onu yalnız `verify-respawn`in "anahtar yok" durumu yakaladı.
- Harita düzeltmesi altın süreyi kısaltıyorsa eski `SOLVER_TIME` durur (kazanılmış madalya düşmesin), ölçülen değer satırın yorumuna yazılır.
- `verify-perf` bu bulut kabında yayındaki sürümde de sınırı aşar (ekran kartı yok): tek başına FAIL kanıt değildir, eski sürümü ayrı worktree'de derleyip yan yana ölç.
- Elle oynayan taze oyuncu, botların göremediğini bulur: yolu örten kart, geç gelen ipucu, üstünden uçulan bayrak (`scripts/hand-play.mjs`, kâğıdı `ekran-turu/player.md`). Üç oyuncu,
  çözücü ve derleme aynı anda koşunca yük 30'u geçiyor ve adımlar zaman aşımına düşüyor: üç oyuncu varken en çok bir doğrulama. Oyuncular üretim derlemesinde oynar; dev sunucusunda dosya düzenlemek kaydı bozar.
- Durup nişan alınan yere (bambu yayı, bacanın dibi, ray çıkışı) düşman yürüyemesin: yanına bir taş koymak yeter (Kyoto, Chiang Mai).
- Dash çıkışında yatık gövde 5-6 karede dikilir; 3 karede sıçrama gibi okunuyor. Kol yüzün önünden geçmez.
- Az mod, az başlık (27 Aralık 2026, kullanıcı): var olanı tersten ya da art arda oynatan mod eklenmez, yeni fikir önce var olan kutucuğa çeşit olur. Dosya, klasör, rota ve görsel adı İngilizce;
  yalnız şehir ve portre kimliği (kayıt anahtarı) Türkçe kalır. Adı değişen sayfa `next.config.ts` `OLD_PATHS`e yazılır. Oyun içinde yolcunun adı kartın altında küçük ve zeminsizdir.

## Birlikte çalışma

Ortak dosyaları ve son doğrulamayı [ana oturum](../../CLAUDE.md#ortak-çalışma) koordine eder. Tek iş tek commit ile teslim edilir.
Kullanıcının kalıcı tarayıcı izni var. İzole profilde başsız Playwright Chromium tercih et. [Ekran turunda](../skills/ekran-turu/SKILL.md) kod ve Node ölçümlerini gerçek cihazda açık kalan konulardan ayır.
