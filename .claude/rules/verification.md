---
paths:
  - "scripts/changed.ts"
  - "scripts/city-quick.ts"
  - "scripts/verify-part.ts"
  - "scripts/part.ts"
  - "scripts/verify-respawn.ts"
  - "scripts/respawn-closure.ts"
  - "scripts/solver-time.ts"
  - "scripts/verify-all.sh"
  - "scripts/runner.ts"
  - "scripts/run.mjs"
  - "scripts/slots.mjs"
  - "scripts/design-lint.ts"
  - "scripts/similarity.ts"
  - "scripts/slow-test.ts"
  - "scripts/new-city.ts"
  - "scripts/city-batch.ts"
  - "scripts/ci-cities.ts"
  - "scripts/preview.cjs"
  - "vitest.config.ts"
  - ".github/workflows/**"
  - "tests/changed.test.ts"
  - "tests/tools.test.ts"
---

# Doğrulama, test seçimi ve makine payı

<!-- CLAUDE.md "Altın kurallar" 2 ve 6'nın ayrıntısı buraya taşındı (18 Aralık 2026). Kök dosyada kısa hâli var. -->

## Hangi komut ne zaman (en hızlıdan en ağıra)

| Ne değişti | Komut | Süre |
|---|---|---|
| Şehir haritası, metni, meydan yolu (yazarken, her turda) | `npx tsx scripts/city-quick.ts <id ...>` | saniyeler |
| Meydan yolu (yazarken) | `node scripts/run.mjs scripts/verify-prelude.ts <id> --goster` | saniyeler |
| Şehrin mekaniği atlanabiliyor mu (harita bitince) | `node scripts/run.mjs scripts/skip-check.ts <id> [aralık]` (yeni mekaniğin karosu betikteki `TOOL`'a eklenir ya da `KARO=xy`) | dakikalar |
| Bir parça yazıldı (her parçadan hemen sonra) | `npx tsx scripts/city-quick.ts <id> --parca <n>` (çözücü: tam + zayıf oyuncu) | saniyeler / dakika |
| Harita bitti, kanıt | `JOBS=2 HIZLI=1 OUT="$(mktemp -d)" bash scripts/verify-all.sh <id>` | dakikalar |
| Yalnız bir yanı (boss, toplananlar…) | `ADIMLAR=BOSS` / `ADIMLAR=REACH,ITEMS` ile aynı komut | daha kısa |
| Kod (motor, arayüz, lib) | `npx tsx scripts/changed.ts --plan` → `npm run test:degisen` | seçime göre |
| Yayın öncesi (ana oturum) | `npm run typecheck` → `npm run test:degisen` → `npm run build` | |

Ajanlar `npm test`, `vitest run --changed` ya da tam `verify-all` koşmaz: `test:degisen` ve şehir başına `city-quick` / `verify-all <id>` yeter.
Bütün testler yalnız motor geneline dokunan değişiklikte ve ana oturumda.

## city-quick (çözücüsüz, saniyeler)

Şehir × adım tablosu; yalnız hata adımı düşürür, uyarılar tablonun altında listelenir. Adımlar:
`ölçüt` (city-check: kayıt, TASLAK, Çok Zor sayıları) · `metin` (check-text) · `meydan` (verify-prelude) · `baş payı` (audit-clearance) ·
`erişim` (audit-reach: toplananlar dayanağın menzilinde) · `tasarım` (`scripts/design-lint.ts`) · `benzerlik` (`scripts/similarity.ts`).
Şehir verilmezse değişen şehirleri alır. `--ayrinti` başarısız adımın bütün günlüğünü ve bütün uyarıları basar.

**Tasarım denetimi** (`npx tsx scripts/design-lint.ts <id>`): çözücüden önce yakalanan deneme-yanılma tuzakları.
Hata: bayrak havada / duvar oyuğunda / tavanın hemen altında · bayraklar arası 75 karodan uzun · ok hattı bayrak, tabela, kişi ya da
başlangıca uzanır · aynı satırda araları açık iki ok tuzağı · çatlak taşın hemen altında ucu açık diken sırası (1 karoluk koridor).
Uyarı: iki bayrak 12 karodan yakın · bayrak dar bacanın içinde · alçak koridorda (tavan ≤ 3 karo) 3+ karo açık dikenli çukur ·
çözücü yoğunluğu (parça başına en çok 2 sarkaç halat, 4 `M`, 10 `N`, 7 tokmak, 8 tırmanma halatı; şehirde en çok 2 sandık; sarkaç
halat ile `M` aynı parçada olmaz). Eşikler 136 doğrulanmış şehrin parça başına en büyük değeri (18 Aralık 2026 ölçümü).

**Benzerlik** (`npx tsx scripts/similarity.ts <id>`): haritanın yapısı (zemin, diken, su, mekanik karolar; süs, kişi, toplanan,
bayrak boş sayılır) sütun sütun başka şehirlerle karşılaştırılır; aynı kaymada eşit giden bir uzanımın puanı yapının değiştiği sütun
sayısıdır (uzun havuz ya da düz saçak ~1 puan). 10-19 = uyarı (ortak deyim olabilir, bak), 20+ = FAIL (kopya parça, 11. madde).
Doğrulanmış şehirlerde en yüksek çift 15 (Şırnak/Hakkari); Kathmandu'dan 160 sütunluk bir parça kopyalansa 47 eder.

## Parça parça doğrulama (`verify-part`, 19 Aralık 2026)

Yeni şehir yazılırken ağır doğrulama sondan önce tek tek parçalara bölünür; **önce her parça, en sonda bir kez `verify-all`**.
`npx tsx scripts/city-quick.ts <id> --parca <n>` hızlı adımları ve `n`. parçayı çözücüyle koşar (`--parca` tek başına: bütün parçalar);
doğrudan `node scripts/run.mjs scripts/verify-part.ts <id> [n|hepsi] [--sure]`. Parça = `partStartsOf` (şehir dosyasındaki yol parçaları) + kapı ardındaki
meydan yolu (çıkışta biter). **Sınır kuralı** (`scripts/part.ts`): parça bayraktan bayrağa çözümlerin zinciridir; çözücü oyun başından
gider, her çözüm ölünce doğulacak yerden (bayrak, varışındaki düğme/ayna/anahtar durumuyla) bir sonraki bayrağa dek koşar, parça sınırı
sonraki parçanın ilk sütunundan önceki son bayraktır. Tek parça istenince önceki parçalar da yürünür (bayrakların taşıdığı bulmaca durumu
gerekir: Floransa'da kule aynası arkadaki kapıyı açar; durum uydurulursa parça yanlış takılır). Tam fizik ve zayıf oyuncu (zıplama %5
alçak, koşu %8 yavaş) ayrı yürünür. Tam harita çözümü yerine bayrak başına çözmenin nedeni: çözücünün makro hamleleri uzun bir zıplama
zincirine ancak oyunun gerçekten koyduğu yerlerden (başlangıç, bayrak doğuşu) hizalanır; rastgele bir sütundan ayakta başlamak
güvenilmez. Bölüm kuralları değişmez, yalnız harita parçalara bölünerek çözülür.

**Tek bacak** (25 Aralık 2026): `BUDGET=1500 node scripts/run.mjs scripts/leg.ts <id> <bayrak> [--zayif]` yalnız o bayraktan sonrakine çözer; zincirin
başını beklemez, bacaklar yan yana koşar. Takılan parçada ilk bakılacak araç budur. Bacak çözülmüyorsa haritayı kolaylaştırmadan önce `part-lab --oyna` ile elle
geç: geçiliyorsa kusur aramadadır. Çözücünün önceliği (`solver.ts` `journey`, `mirrorPull`, `peal`, `dye`) hedefe duvarların çevresinden yol uzaklığıyla (`wayTo`)
bakar; yeni bir bulmaca kapısı `wayTo`nun `solid` listesine eklenir, kalıcı ilerlemesi (yanan çiçek, çalan çan) öncelikte pay alır.

## Bölüm laboratuvarı (`part-lab`, 24 Aralık 2026)

`verify-part` "geçilir mi" der, `node scripts/run.mjs scripts/part-lab.ts <id> [n|hepsi]` "neden, nasıl" der:
- `--sil=<karolar> [--yerine='#']`: **mekanik gerekli mi.** Karolar silinince parça geçilmemeli; geçilirse kestirmenin yolunu yazar, çıkış kodu 1.
  Şehrin ana mekaniği her parçada bu denemeden geçer: süs gibi duran mekanik bölüme bir şey öğretmez.
- `--iz [--zayif]`: çözücünün yolu adım adım (ayak yeri, tuş, olay). Yol oku: oyuncunun ekranda göreceği çözüm bu mu?
- `--yer=x,y --oyna='0.3:r 0.5:rz 0.2:x' [--saat=] [--ok]`: tuş tuş oynatır, olayları saniyesiyle yazar.
- `--harita=<dosya>`: aynı işler düz metin bir deneme haritasında (başlangıç ve çıkış yoksa kendisi koyar). Ölçüyü önce burada bul, sonra parçaya taşı.

**Altın süre**: `node scripts/run.mjs scripts/solver-time.ts <id>` parçaları çözüp süreleri toplar (son satır yol parçaları toplamı ve meydan yolu dahil
toplam; `SOLVER_TIME`e **toplam** yazılır, madalya meydan yolunu da kapsar; Oaxaca/Floransa'da tam harita yakınsamaz); süre ilk bulunan yolundur, `--en-iyi` her bayraktan bayrağa en kısa yolu arar (dakikalar, çok daha kısa süre verir). `--tam` eski kip: bütün haritayı çıkışa dek çöz. Süre, bayrak doğuşundan bir sonraki bayrağa dek
çözümlerin toplamıdır (doğuşta oyuncu durarak başlar, taşınan ivme sayılır değil): tam haritadaki süreden farklı olabilir, her şehirde aynı kural.
İlk bulunan yol en kısadan çok uzunsa hile sınırını `FLOOR_TIME` ile ayrı tut (Cartagena, Oaxaca, Porto). Harita kısalınca madalya sıkılaşmasın diye eski süre durur.

**verify-respawn** her (bayrak, durum) çifti için oyuncuyu öldürüp yeniden doğurur ve yalnız SONRAKİ bayrağa (son bayraktan kapıya, kapıdan
çıkışa) dek çözer; varılan (bayrak, düğme/anahtar durumu) çiftleri iş listesine girer (`scripts/respawn-closure.ts`). Her çift bir sonrakine,
son çift çıkışa vardığı için "hangi bayrakta, hangi durumda doğarsa doğsun çıkışa varılır" kapanışla kanıtlanır. Bayrak atlanıp ileri bayrağa
varılırsa o bayrağa eklenir; her bayrağa ve kapıya en az bir kez varılmalı. Plakası ya da anahtarı olmayan şehirde bayrak başına tek durum
vardır (ilk varışta durur); plakalı şehirde ilk varıştan sonra `EXTRA` (150) açılım daha diğer durumlar için aranır (yalnız plaka/anahtar
araya düşüyorsa). `AYRINTI=1` her çiftin açılım sayısını ve süresini stderr'e yazar. Çıktı biçimi eskisiyle aynı (`OK/FAIL … doğuş noktası a/b`).

## verify-all.sh (çözücülü kanıt)

`bash scripts/verify-all.sh [şehir ...]`: tip → (tam kipte testler) → şehir × adım paralel (`LEVELS RESPAWN BOSS REACH ITEMS ENEMIES`)
→ (tam kipte derleme, tarayıcı adımları). Ortam değişkenleri:

- `HIZLI=1`: derleme, tam test takımı ve tarayıcı adımları atlanır; kullanılmayan değişken (TS6133…) yalnız uyarıdır (başka ajanın
  yarım dosyası senin şehrini düşürmesin). Tam kipte ve yayında yine hatadır.
- `JOBS=n`: en çok n süreç. Verilmezse boştaki çekirdek (`npx tsx scripts/runner.ts is-sayisi`). **Paralel ajanlar `JOBS=2` verir.**
- `ADIMLAR=LEVELS,RESPAWN`: alt küme. Tipik: meydan yolu → `LEVELS,RESPAWN` · boss → `BOSS` · toplanan / gizli köşe → `REACH,ITEMS` ·
  düşman ya da ok → `ENEMIES` · harita parçası → hepsi.
- `ADIM_SURE=s`: adım başına süre sınırı (varsayılan 1200 sn). Aşan adım `⏱ TIMEOUT` yazar ve süreç grubuyla öldürülür.
- `OUT=dizin`: günlükler (`<şehir>.log`). Verilmezse her koşuya yeni geçici dizin. Betik yalnız kendi `<şehir>.log` dosyalarını siler;
  dizindeki başka dosyalar (çağıranın günlüğü) korunur.
- `TIP=0`: tip denetimini atla (aynı ağaçta az önce koştuysan) · `YUK=0`: yük kapısını kapat · `KARE=1`: HIZLI kipte de tarayıcı adımları.
- Düşman adımının çözücü yolu `$TMPDIR/seksek-yol` altında harita + fizik özetiyle önbelleklenir (koşular ve ajanlar arasında paylaşılır).

## Tek koşucu ve makine sırası (`run.mjs`, 23 Aralık 2026)

Beş şehir ajanı 4 çekirdekte yükü 18'e çıkardı: 16 sn'lik iş 75 sn sürdü, 1818 komutun 59'u 120 sn'yi aştı, 22'si süre sınırında kesildi, 56
önizleme boş geldi. Neden: ajanların elle başlattığı çözücüler hiçbir sıraya girmiyordu.

- **Çözücü ya da simülasyon koşan her betik** (geçici deneme betikleri dahil): `node scripts/run.mjs [--sure=sn] <betik.ts> …` ya da `-e "kod"`.
  esbuild ile tek dosyaya derler (23 Aralık ölçümü: aynı arama 7,5 → 5,5 sn, Bursa LEVELS 16,8 → 14,6 sn işlemci; tsx her işleve ad sarmalayıcısı koyar) ve makine genelinde yer
  bekler (`scripts/slots.mjs`: çekirdek başına bir iş, uzun adımlar dörtte birini kısalara bırakır). `verify-all`, `city-quick`, `test:degisen` bunu kendisi kullanır.
- **Süre sınırını `--sure` ile ver, `timeout` ile değil:** sırada beklenen süre sayılmaz. 124 = süre doldu. `ADIM_SURE` de böyle sayılır.
- 1 dakikayı aşacak iş baştan `run_in_background` ile koşar; ön planda bekletip 120 sn'de düşürme. Aynı komutta art arda uzun iş dizme.
- **Önizleme:** `node scripts/preview.cjs <id> '12,18;80,10;boss' çıktı.png` bütün yerleri tek tarayıcıda çeker, yan yana koyar (4 kare ~35 sn). Kare boşsa
  çıkış kodu 3. Kare başına ayrı komut koşma.
- `SIRA=0` sırayı kapatır (testler). Ölen sürecin yeri kendiliğinden boşalır.

## Makine payı (kosucu)

`scripts/runner.ts` bütün şehir koşucularının (verify-all, city-quick, test:degisen şehir adımları) ortak havuzu. İş birimi (şehir, adım);
her adım `node --import tsx` ile tek süreç (npx katmanı yok, süre sınırında gerçekten ölür). Yük kapısı: 1 dakikalık yük çekirdek
sayısını aşınca yeni adım beklenir (city-quick en az 2, çözücü adımları en az 1 süreçle sürer). `test:degisen` vitest'i de
`--maxWorkers=<boştaki çekirdek>` ile koşar. 18 Aralık 2026 dersi: 10 şehir ajanı JOBS'suz koşunca yük 35'e çıktı, şehir başına
verify-all ~25 dk sürdü ve zaman aşımları oldu.

## Test seçimi (`scripts/changed.ts`, `npm run test:degisen`)

`test:degisen` yalnız değişikliğin dokunduğunu koşar: değişen dosyayı **doğrudan** içe aktaran vitest dosyaları
(dolaylı zincir izlenmez; şehir verisi yalnız `DATA_TESTS`; 15 Aralık 2026, kullanıcı: "gereksiz test koşmasın"),
`verify-levels` + `verify-respawn` + `bossbot` şehir dosyası değişen şehirlerde (motor değiştiyse her defterden nöbetçi şehir).
Yeni şehrin kayıt satırları (`levels.ts`, `boss.ts`, `types.ts`… yalnız o şehrin kimliğini anan ya da kendi bloğundaki farklar) motor
değil şehir verisi sayılır (18 Aralık 2026: `cityDataOnly`). Önce `--plan` ile neyin koşacağına bak (`--taban HEAD`: yalnız
commit'lenmemiş değişiklikler). Yapılandırma (package.json, tsconfig, vitest ayarı, CI, `scripts/changed.ts`) değişince kendiliğinden
bütün testler koşar. Fizik ya da çözücü bir yolu **kapatabilecek** biçimde değiştiyse (hız, zıplama yüksekliği, çarpışma, çözücü
betikleri) yayından önce `npm run test:degisen -- --hepsi` ile bütün şehirler taranır. Motora yeni mekanik eklendiyse önce
`npx tsx scripts/physics-equal.ts` (~4 dk): eski şehirler yayındaki sürümle bire bir aynı oynuyorsa (`AYNI`) çözücü taraması gerekmez,
boss değiştiyse yalnız `bossbot` koşar; FARK çıkan şehirler `verify-all` ister. Yalnız yeni bir yetenek ekleyen değişiklikte
(ör. baca sekmesi) nöbetçi şehirler ve değişen şehirler yeter. Tam `npm test` 4 çekirdekli bulut kabında ~55 sn, 10 çekirdekte daha kısa (boss botları testte değil,
`scripts/bossbot.ts`te).

Motor, parkur üretici ya da parça havuzu değişince önümüzdeki 8 günün Günün Parkurları da çözülür (`gunluk · parkur 1/4…4/4`, dört iş).

**Hızlı kalsın (21 Aralık 2026: tam koşu 98 → 55 sn, tek test silinmeden).** Vitest dosyaları paralel, dosya içini sırayla koşar: çözücü
koşan testleri konusuna göre ayrı dosyaya böl (`mechanics`, `mechanicsEurope`, `mechanicsAsia`, `mechanicsRope`, `mechanicsBeam`; ortak
kurulum `tests/helpers/world.ts`), tek dosya ~20 sn'yi geçmesin. Betikler `tsx` ile koşar: başka dosyadan gelen sabite sıcak döngüde her erişim bir
getter çağrısıdır; `sim.ts` ve `solver.ts` `T`yi bu yüzden dosya başında yerele alır (`import { T as TILE }`), çözücü %30-40 hızlandı. Nöbetçi şehirler
(`SENTINELS`) 20 sn'nin altında çözülür; şehir büyürse nöbetçiyi değiştir. Uzun
taramayı `--pay=i/n` ile parçala ve aynı anda koş. Çözücüyü hızlandırınca durum sayısı ve süre eskisiyle birebir aynı mı diye bak.

**Yavaş test muhafızı** (`scripts/slow-test.ts`): `test:degisen` vitest'in JSON raporunu okur; adında "çözücü"/"solver" geçmeyen tek bir
test 5 sn'yi (yük/çekirdek oranıyla ölçeklenir, `YAVAS_SINIR` ms) aşarsa koşu düşer. CI'da yalnız uyarır. 18 Aralık 2026: günlük mod
testi önbelleksiz iş yüzünden 21 sn sürüyordu. Gerçekten çözücü koşan test adında "çözücü" geçsin.

Yeni test gerçek bir davranışı koruyorsa eklenir; test, koruduğu modülü içe aktarsın (ya da yolunu dize olarak okusun) ki seçici onu
o modül değişince bulsun. Yinelenen ya da hiçbir şey yakalamayan testi silmek serbesttir. Örnek: `tests/sim.test.ts` "ok tuzakları aynı
hizada" testi ok tuzağının katı karo olduğunu hesaba katmadığı için hiçbir şeyi yakalamıyordu (18 Aralık 2026'da düzeltildi; bir
muhafız yazınca bir kez bilerek bozup kırmızı gördüğünü doğrula).

## CI ve test bütçesi

Doğrulamaları yerelde birleştir ve GitHub Actions tekrarlarını sınırlı tut.

- Önce yerelde: yukarıdaki zincir ve değişen şehirler için `HIZLI=1 OUT="$(mktemp -d)" bash scripts/verify-all.sh <id ...>` push'tan **önce** geçer.
- PR başına tek CI koşusu: iş parça parça PR'a bölünmez, az sayıda büyük PR açılır; PR'a düzeltme için art arda push atılmaz,
  düzeltmeler yerelde doğrulanıp tek push'ta gider. Yarım iş taslak (draft) PR'dadır; CI taslakta koşmaz.
- CI tek workflow, tek iş: kurulum (önbellekli) → typecheck → city-check → etkilenen testler (`scripts/changed.ts --test`) → build
  → yalnız değişen şehirlerin çözücü denetimi (`scripts/ci-cities.ts`, aynı kural). Bütün testler elle "hepsi" ile ya da yapılandırma
  değişince. `main`e push'ta CI koşmaz (aynı ağaç PR'da test edildi). Bütün şehir taraması yalnız elle.
- Yeni test bu işin içine eklenir; yeni workflow, matris ya da ikinci iş açılmaz.
- concurrency/cancel-in-progress, `paths-ignore` (docs, .md) ve `timeout-minutes` yerinde kalır.

## Önizleme (`scripts/preview.cjs`)

`node scripts/preview.cjs <id> [yer] [çıktı.png]` (Playwright depoda bağımlılık değil, harici araçtır: Ahmet'in Mac'inde başına `NODE_PATH=/Users/ahmetakyapi/.hammerspoon/node_modules` eklenir; bulut kabında Chromium ve Playwright hazır, `require('playwright')` doğrudan çalışır). Port: `--port=`, yoksa `PORT`,
yoksa 3101 (ortak sunucu) sonra 3100 denenir. Kopyalanan kare boşsa (düz renk) 5 kez yeniden dener, yine boşsa "UYARI" yazar
(sunucu derliyordur, bir kez daha çalıştır). Next aynı klasörde tek geliştirme sunucusuna izin verir: açık olanı kullan, durdurma.

- Denetimi süreyle sınırlarken `timeout <sn> node --import tsx scripts/<ad>.ts` yaz: `timeout … npx tsx` yalnız sarmalayıcıyı durdurur, asıl süreç çalışmayı sürdürür. Uzun `verify-all`ı `ADIMLAR` ile bölerek koş (ENEMIES ayrı): kap yeniden başlarsa yalnız o parça yinelenir.
- **Yalnız düşman eklenen şehir** (26 Aralık 2026; harita, ok ve platform aynı): `TOHUM=7 node scripts/run.mjs scripts/verify-enemies.ts <id> --dusmanli --ayrinti`.
- **ENEMIES süre sınırına takılırsa** (Dublin, Ushuaia; 31 Aralık 2026): `--parcali` her parçayı kendi bayrağından dener, oklular dahil. Önce `--parcali --ayrinti --liste` parçaları yazar,
  sonra `PARCA=<n> TOHUM=7 … --parcali` işleri üçer üçer yan yana koşar; her biri saniyeler sürer.
  Bot yalnız bir düşmanın bir dakikada gezdiği yerden geçen parçaları oynar; `--liste` seçimi yazar, `PARCA=3,5` daraltır (Manisa 28 sn; bütün şehir yük altında 15 dakikayı aşıyordu). Çözücü düşmanı görmez, öbür adımlar yinelenmez.
- Çözücü testi boş makinede 20 sn'yi aşıyorsa kendi süre sınırını taşır (`}, 90_000)`); genel 30 sn yükte rastgele düşürür (28 Aralık 2026, beş test).
- Mekanik değişince `verify-enemies` botu takılırsa önce eski sürümde aynı tohumla koş (`TOHUM=7 --ayrinti`): ölüm yoksa neden çoğu kez botun izi kaybetmesidir
  (Napoli, 28 Aralık 2026). Ölüm sınırları gevşetilmez.
