# Ortak görev kâğıdı: on yeni şehir (her tasarımcı bir şehir)

Kullanıcının isteği (aynen): "10 şehir daha ekleyelim … diğerlerinden farklı bambaşka seviyede değişik detaylar … çok akıcı çok güzel keyifli kafa yoran zorlayan farklı mekaniklere sahip olan eğlenceli … çok zor ve benzersiz olsun."

## Önce oku
CLAUDE.md "Bölüm ölçütleri" 1-12, `.claude/rules/bolumler.md` (lejant, tasarım tuzakları, **"On şehrin mekanikleri"**: ölçülmüş menziller), `.claude/rules/metin.md`, `.claude/skills/yeni-sehir/SKILL.md` ve `yeni-dunya-sehri`. Örnek: `game/cities/tiflis.ts`, `game/finales/tiflis.ts` (kopyalama; yalnız biçim).

## İş
1. `game/cities/<id>.ts`: en az 6 parça, şehrin GERÇEK yerleri. Şehrin yeni mekaniği omurgadır: 1. parça güvenli yerde tek başına öğretir, sonra her parça onu bir başka var olan mekanikle birbirine BAĞLAR (yan yana koymak değil; biri olmadan öbürü çözülmez), her parça mekaniğe yeni bir soru sordurur. En az bir "önce düşün" anı.
   Akıcı olsun: doğru çözünce durmadan akan bir hat doğar. Düşünce kısa cezalı, geri dönüşlü. Kıl payı ve kör atlayış yok. Parçanın sonu tepeye dek kapalı, kestirme yok.
   Baca (en az 6) ve zamanlama ölçütleri (40 karo, 7 tür, düz yol ≤ 16) için dolgu yapma: bacayı mekaniğin parçası yap.
2. `game/finales/<id>.ts`: meydan yolu, mekaniğin en zekice hâli, tek bulmaca + saklı nazar boncuğu.
3. Metin: `game/levels.ts` ve `game/content.en.ts` içinde YALNIZ kendi şehrinin kaydı (takma ad, alt başlık, not, 4+ kişi, laflar, hatıra, giriş, 3 bilgi, gizli bilgi, tabelalar), `game/stories/<id>.ts`, `game/flagMoments.ts` ve `game/features.ts`te kendi satırların. TASLAK sözü kalmaz. TR + EN, sıcak, kısa, şehre özgü; yanlış bilgi yazma (emin değilsen yazma); kişi adları oyunda tekrar etmez (grep ile bak). Kişilerin görünüşü (`look`) çeşitli.
4. `game/terrainDraw.ts` `PART_LOOKS`ta şehrin satırı (her parçaya ayrı kaplama; `PART_PROPS` ve çizimleri çizer yapar).
5. Madalya: `game/medals.ts` kendi iki satırın (`solver-time`, `bossbot` çıktısı) ve kayıttaki `medals`. SOLVER_TIME ≤ 140, BOSS_TIME ≤ 45. Boss kaydı (`game/boss.ts`) hazır: dokunma; arenayı `moves`e göre kur.

## Çalışma döngüsü
Her parçayı yazınca `npx tsx scripts/sehir-hizli.ts <id> --parca <n>`; hepsi bitince `npx tsx scripts/sehir-hizli.ts <id>` TEMİZ; sonra `JOBS=2 HIZLI=1 OUT="$(mktemp -d)" bash scripts/verify-all.sh <id>` (arka planda, süre sınırıyla). Çözücü bir parçada 60 sn'yi aşıyorsa haritayı sadeleştir. Çözücünün bulduğu yolu oku: bulmacayı atlayan kestirme bulduysa kapat ("mekanik gerekli mi" denemesi: mekaniğin karosunu silip çözdür, geçememeli; en az üç parçada yap ve sonucu yaz).
Görüntü: dev sunucusu http://localhost:3100 (kapatma), `PORT=3100 node scripts/preview.cjs <id> 'x,y' <dosya.png>`; mekaniğin çizimi hâlâ yapılıyor olabilir.

## Sınırlar
Ortak dosyalarda yalnız kendi satırların; Edit aracıyla küçük değişiklik (başkaları aynı anda yazıyor: dosya değiştiyse yeniden oku, asla bütün dosyayı yazma). Motor dosyalarına (`game/sim.ts`, `game/harika.ts`, `scripts/solver.ts`, `scripts/*`) dokunma: hata ya da eksik bulursan en küçük örnek haritayla raporla. Commit, push, git checkout/restore/stash/reset/clean, pkill yok. Geçici dosyalar /tmp/claude-0/s/033278021990/scratchpad/<id>/ altında. JOBS=2.

## Rapor
Parça parça: yer, fikir, hangi mekanikler nasıl bağlı, "önce düşün" anı. Son komut çıktıları (sehir-hizli, verify-all satırları, süreler), "mekanik gerekli mi" sonuçları, açık kalanlar, motor için bulduğun kusurlar. Çıktısız "geçti" yazma.

# Şehir notları
- **oslo** (kayak rayı `ž`): Holmenkollen atlama kulesi, Opera'nın yürünen çatısı, Vigeland Parkı, Akerselva, Frognerseteren tramvayı, Akershus, Oslo Fiyordu. Sorular: rayı nerede bırakmalı (kısa/uzun atlayış aynı raydan); iki rayın arasında hız taşımak; saate bağlı köprüye/bloğa doğru anda varmak için geç binmek; çıkış rayında yavaşlayıp ok aralığına girmek; raydan bacaya. Meydan: Holmenkollen atlayışı, tek uzun iniş, üç bırakma noktası. Boss Yosunlu Trol (lunge, quake, fury skip: sahanlık gerekir).
- **valletta** (top `č Č`): Upper Barrakka bahçesi, St. Elmo, Strait Street, renkli balkonlar, Büyük Liman luzzu kayıkları, St. John's, su kemerleri. Sorular: toptan topa zincir (yanlış açı alttaki yola döndürür); atışla ritim bloğunun penceresine varmak; vurulan plaka/tek yön duvar; topun içinde beklerken okları saymak. Meydan: birbirine bağlı top bahçesi, hangi topa hangi açıyla. Boss Gözlü Kayık (pull, squeeze, fury snare).
- **bern** (izafiyet `ī`): Zytglogge, Einstein evi, Laubengang revakları, Aare nehri, Ayı Parkı, Gül Bahçesi, Bern Münster. Oyuncunun durup düşündüğü tek şehir. Sorular: platformları adım adım istediğin yere getirmek (zaman harcamak), okun uçuşunu havada dondurup altından geçmek, ritim bloğunun tam yanında durmak, iki platformu aynı anda hizalamak, bölge içi/dışı farkı. Meydan: Zytglogge içi. Boss Çıngıraklı Soytarı (decoy, skip, fury teleport: arenada izafiyet YOK).
- **karlovyvary** (baloncuk `ē`): Mlýnská kolonadası, Vřídlo gayzeri, Diana kulesi ve füniküleri, Moser cam işliği, Teplá deresi, Grandhotel Pupp, kaplıca gofreti. Sorular: baloncuğu ne zaman patlatmalı; dikene bilerek patlatıp korumayla geçmek; iki baloncuk arası zıplayış; buhar/tıpa/havuz `ù`, nefes bacası ile birleşim; pul için yanlış görünen yöne sürmek. Meydan: cam işliği. Boss Porselen Kupa (volley, pull, fury squeeze).
- **guanajuato** (boya `ą ę į ų`, taşlar `Ą Ę Į ŏ ĝ ů`): Callejón del Beso, yeraltı sokakları, Teatro Juárez, Pípila, Universidad merdivenleri, gümüş madeni, renkli evler. Sorular: hangi sırayla boyanmalı; almaman gereken kabın üstünden atlamak; renkli taşın üstünde durmak için o renkte OLMAMAK; yıkanıp yeniden boyanmak; renkle açılan kestirmede ritim. Meydan: üç kap, dört kapı, tek çeşme. Boss Boyacı Kurbağa (lunge, throw, fury decoy).
- **ushuaia** (rüzgâr gülü `ŵ`, yelkenli taş `Ŵ`): Les Éclaireurs feneri, Beagle Kanalı, Dünyanın Sonu Treni, Martial buzulu, eski hapishane müzesi, bayrak ağaçları (rüzgârdan eğik), Tierra del Fuego parkı. Sorular: gül sırasını kurup geri dönmek; rüzgâr arkadan uzun, karşıdan kısa zıplayış; aynı rüzgâr bir taşı getirirken öbürünü götürür; baca içinde rüzgâr. Meydan: fener adası. Boss Kütük Kunduzu (charge, snare, fury quake).
- **sanjose** (kanca `ŝ`): Teatro Nacional, Mercado Central, kahve tarlası, Poás yanardağı krateri, bulut ormanı asma yolu, boyalı öküz arabaları (Sarchí), La Sabana. En akıcı şehir: yere değmeden halka zinciri. Sorular: iki halka menzildeyken yön seçimi; savrulup ritim bloğuna; halkadan bacaya; çekilirken hareketli platform/ok aralığı. Meydan: bulut ormanı. Boss Boyalı Araba Tekeri (charge, rally, fury skip).
- **agra** (yansı `ĭ ĩ Ĭ`): Tac Mahal havuzu, Agra Kalesi (kırmızı kumtaşı), Mehtab Bağı, Yamuna, mermer kakma ustaları, İtimadüddevle, baoli (basamaklı kuyu). Sorular: yansın nilüfere varsın diye sen nerede durmalısın; sen yüksek basamaktayken o suda; hareketli platformda taşınırken yansın sıradaki nilüferleri tarar; iki nilüferi tek zıplayışta. Meydan: Tac'ın uzun havuzu, tek eksen, sıra serbest ama yol tek. Boss Kakma Fil (crush, shadow, fury rally).
- **harbin** (buz bloğu `Ō ō`): Ayasofya, Buz ve Kar Dünyası, Songhua nehri, Zhongyang (Merkez) Caddesi, Kaplan Parkı, Sun Adası kar heykelleri, buz fenerleri. Sokoban gibi ama hızlı: blok nereye kayarsa durur? Sorular: durdurucu olarak ilk bloğu kullanmak; suda yüzdürüp basamak yapmak; dikeni örtmek; plakaya oturtmak (sandık plaka `D` ilişkisi: bloğun plakaya basıp basmadığını denetle); çatlak taş üstünden kaydırmak. Meydan: buz sarayı, üç blok. Boss Buz Fenerli Sazan (lunge, rain, fury squeeze).
- **chiangmai** (ateş `ŋ`, fener `Ŋ`): Tha Phae Kapısı, Doi Suthep merdivenleri, Yi Peng fenerleri, Bo Sang şemsiye köyü, gece pazarı, Ping nehri, Mae Sa şelalesi. Sorular: ateş yetecek mi (7 sn) en kısa yol hangisi; dash yok; sudan kaçınarak ateşi taşımak; önce uzaktaki feneri mi yakmalı; yükselen feneri basamak olarak kullanıp ikinci ateşe varmak; `V` rüzgâr/`ñ` ayna yok. Meydan: Yi Peng gecesi, üç fener. Boss Dev Kâğıt Şemsiye (shield, rain, fury crush).

# İkinci dalga (valletta, karlovyvary, guanajuato, ushuaia, agra, harbin, chiangmai): ilk üç şehirden öğrenilenler

**Tasarımın hazır.** Şehrinin planı `docs/devir/tasarim/<id>.md`; onu iki eleştirmen inceledi: `<id>.oyuncu.md` (hangi parça zayıf, yerine ne) ve `<id>.motor.md` (motorda çalışan ölçü, kapatılacak kestirme). Motor kusuru varsa `tasarim/motor-kusurlari.md`. Kurarken önce planı ve iki eleştiriyi birlikte oku; eleştirmenin "mutlaka" dediği uygulanır ya da neden uygulanmadığı rapora yazılır. Plan taslaktır: ekranda daha iyi oynayan bir şey bulursan değiştir, ama ana mekanik ve yan mekanik havuzun değişmez (öbür şehirlerle çakışmasın diye paylaştırıldı).

**Laboratuvar** (haritayı kurmadan önce ve sonra): `node scripts/kos.mjs scripts/parca-lab.ts <id> <n>`
- `--sil=<karolar> [--yerine='#']`: mekanik gerekli mi. Kestirme varsa çıkış kodu 1 ve kestirmenin yolu. Her parçada koş; "gerekli" çıkmayan parça bitmemiştir.
- `--iz [--zayif]`: çözücünün yolu adım adım (zayıf oyuncununki de). Yolu oku: oyuncunun ekranda göreceği çözüm bu mu, yoksa çözücü başka bir şey mi buldu?
- `--yer=x,y --oyna='0.3:r 0.5:rz 0.2:x' [--saat=] [--ok]`: tuş tuş dene, olayları gör. `--harita=<dosya>`: küçük deneme haritası.
Bir parçayı on kez çözdürüp ayarlamak yerine önce küçük haritada ölçüyü bul, sonra parçaya koy.

**Tuzaklar** (ilk üç şehirde saat yedi):
- Ritim bloğu `{ }` en çok bir parçada. İlk üç harita ona yaslandı; senin havuzun başka.
- Bitmeden metin yazma: harita üç kez değişir. Sıra: parçalar → meydan → sehir-hizli temiz → metin → verify-all.
- Bir parçayı değiştirince yalnız onu yeniden koş (`--parca n`), bütün şehri değil. verify-all'u iki kezden fazla baştan koşma: düşen adımı `ADIMLAR=RESPAWN` gibi tek başına yinele.
- Nefes bacası, ritim ve raylı platformların evresi sütuna bağlıdır: parçanın genişliğini değiştirince sonraki parçaların evresi kayar (genişlikler dördün katı kalsın).
- Çözücü bir parçada 60 sn'yi aşıyorsa durum patlamıştır: aynı ekranda iki saatli mekanik + sandık + anahtar birlikte olmasın.

**His ölçütü.** Bitince şehri ekranda oynat: `node scripts/kos.mjs scripts/oyna.ts <id> <dizin> --ara=3 --port=3100` ve föyleri aç. Her parça için dürüstçe cevapla: ne yapacağım bakınca belli mi, yanılınca nereye dönüyorum, çözünce durmadan akıyor mu, bir önceki parçadan başka bir şey mi hissettiriyor? "Hayır" olan parçayı düzeltmeden rapor verme. Föy yollarını rapora koy.

**Düşman.** Düşmansız şehir olmasın: iki üç parçada, bulmacayı bölmeyen ama yola renk katan 3-6 düşman (yürüyen `e`, uçan `f` ve yakışıyorsa bir üçüncü tür); biri mekaniğinle etkileşsin (ör. savrulurken üstünden geçilen, blokla ezilen, rüzgârla sürüklenmeyen).
