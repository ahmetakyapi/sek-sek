---
name: yeni-sehir
description: Sek-Sek'e yeni şehir eklemenin ortak yolu — araştırma, yeni mekanik, iskelet, harita ve final, boss, çizim, TR ve EN metin, ses, kayıt ve doğrulama birlikte. "Yeni şehir ekle", "on yeni şehir", "şehir dalgası" dendiğinde kullan. 81 ilin hepsi oyunda olduğundan yeni şehir bir dünya defterine girer: bu skill'den sonra `yeni-dunya-sehri` okunur. Var olan şehre bölüm için `yeni-parca`, parkur için `yeni-parkur`.
argument-hint: "<şehir adı ya da kaç şehir> [yeni mekanik fikri]"
---

# Yeni Şehir

İstek: $ARGUMENTS

81 ilin hepsi yapıldı. Kullanıcı yalnız "yeni şehir" derse sıradaki adayları `docs/roadmap.md`'den seç ve
[`yeni-dunya-sehri`](../yeni-dunya-sehri/SKILL.md) farklarıyla bu yolu izle. Zorluk, mekanik ve şehir seçimi kullanıcıya sorulmaz.

## Akış (her satırın kapısı komut çıktısıdır; kapı geçmeden sonraki satıra geçilmez)

| # | İş | Kim | Kapı |
|---|---|---|---|
| 0 | Karar: yerler, beş yenilik, kombinasyon zinciri | ana oturum | beş yeniliğin beşi de yazılı |
| 1 | Mekanik: [`yeni-mekanik`](../yeni-mekanik/SKILL.md) | ana oturum | mekaniğin testi ve `levels.md` ölçüsü var |
| 2 | İskelet, boss kaydı, şehir geneli ayar (`wind`, `indoor`) | ana oturum | `npx tsc --noEmit` temiz; `city-quick` yalnız TASLAK diyor |
| 3 | Harita, final, o şehrin metni ve madalyası | şehir başına bir `level-designer` | parça parça `city-quick <id> --parca <n>`, sonda bir kez `verify-all` |
| 4 | Çizim: katman, hatıra, boss, zemin | 3-4 şehre bir `artist` | önizleme görüntüsü Read ile okundu |
| 5 | Birleştirme, TR/EN, kartlar, taze inceleme | ana oturum, `kod-inceleyici` | "Bitti" listesi |

**Yarıda kalan iş:** nerede kalındığını dosyalar söyler, hafızana güvenme: `grep -rln TASLAK game components lib`, `git status --short`,
`npx tsx scripts/city-quick.ts <id ...>`. Geçmiş adım, bağlı olduğu dosya değişmediyse yinelenmez.

## 0. Karar (sormadan ver, raporda gerekçele)

- **Çok Zor:** yeni şehir Çok Zor, boss kademesi 3 (`new-city.ts` başkasını kabul etmez). Ölçüsü `game/challenge.ts` `COK_ZOR_MIN`, kuralı `CLAUDE.md`
  "Bölüm ölçütleri" 9-13 ve `.claude/rules/levels.md` "Çok zor kademe".
- **Yerler:** en az altı gerçek yer (ana yol en az 6 parça, her birinin kendi `PART_LOOKS` kaplaması) ve meydan yolu için bir yer daha.
- **Beş yenilik, hepsi zorunlu** (13. madde): kendi mekaniği · kendi süs, canlı ve hava ayrıntısı · kendi özelliği (`game/features.ts`) · mekaniğini
  sınayan mücadele · az bilinen, doğrulanmış bilgiler. Var olan mekaniğin yeni adı sayılmaz: `game/sim.ts`, `contraptions.ts`, `sports.ts`, `wonders.ts`,
  `marvels.ts` başlıklarını ve `levels.md` lejantını tara.
- **Kombinasyon zinciri:** parça → birlikte çalışan iki ya da üç mekanik → "önce düşün" anı → mekân ve kaplama. Parçaları kurmadan önce yaz.
- **Hatıra, boss, insanlar:** hatıra yiyecek ya da el işi; boss şehrin bir ayrıntısından, dost hayvanla aynı tür değil, yeni hamlelerden ya da öfke
  evresinden birini taşır (`boss.md`). Dört kişiden ilki esnaftır, yanında tezgâh `s`. Adlar oyunda tekrar etmez, ilk adıyla ara:
  `grep -rn "<Ad>" game lib components` boş dönmeli.
- **Bilgi:** tarih ve sayı doğrulanmış olsun, emin değilsen yuvarla. Yurt dışı şehir adı her dilde İngilizce yazılır (`tests/books.test.ts`).

## 2. İskelet: `scripts/new-city.ts` (ana oturum, bir komut)

```bash
npx tsx scripts/new-city.ts <id> --defter … --kuru         # önce ne yapacağını gör (bayraklar: yeni-dunya-sehri 1. adım)
npx tsx scripts/new-city.ts --toplu dalga.json             # birden çok şehir tek komutta (JSON ya da TSV; alanlar bayrak adları)
npx tsc --noEmit && npx tsx scripts/city-quick.ts <id>     # TASLAK kaldıkça "ölçüt" FAIL beklenir: doldurulacakların listesi
```

Betik bütün kayıtları **TASLAK** işaretli, derlenen ve testleri geçen değerlerle yazar ve sonunda doldurulacakların listesini basar:
`types.ts` CityKey · `levels.ts` import + `LEVELS` kaydı + `DECOR_CYCLE` · `content.en.ts` · `cities/<id>.ts` ve `finales/<id>.ts`
taslak haritası + `finales/index.ts` · `art.ts` CITY + `buildLayers` case · `boss.ts` · `bossLines.ts` · `bossDraw.ts` PAINT ve `enemyDraw.ts`
KEEPSAKES (son şehrin çizimini ödünç alır) · `flagMoments.ts` · `features.ts` · `music.ts` SCALES · `terrainDraw.ts` LOOK ·
`stories/<id>.ts` (ilk iki kişinin diyaloğu) + `index.ts` · `TurkeyMap` COORDS · `customLevel.ts` CITY_CODES (sona) · `medals.ts` taslak süre ·
`sim.test.ts` plaka · `storage.ts` MAP_VERSION + ORDERS · `cloud.test.ts` mapNews ·
`lib/releaseNotes.ts` RELEASE_NOTES + `ui.en.ts` · `layout.tsx`, `hakkinda`, `icons.cjs` sayıları · README satırı.

- **İdempotent:** şehir varsa dokunmaz. Bir çapa bulunamazsa hiçbir dosya yazılmaz, hangi çapanın kaydığı söylenir: betiği düzelt, elle yazma.
- Geri alma gerekiyorsa yalnız bu görevdeki taslak farklarını ayır. Paylaşılan ağaçta betiğin önerdiği toplu geri alma başka değişiklikleri de silebilir.
- Doldurulacakları bul: `grep -rn TASLAK game components lib README.md app .github`. `city-check` TASLAK kalan her tabloyu ve dosyayı FAIL sayar.

## 3. Paralel iş

**Ajanları açmadan önce ana oturum** `game/boss.ts` kaydını (ad, hareketler, `tier`, kutu `w/h`, taunt) ve şehir geneli ayarları
(`LevelDef.wind`, `indoor`) yazar: tasarımcı yalnız harita dosyalarına dokunur, bunları değiştiremez. Boss TASLAK kalırsa tasarımcının
bossbot süreleri iskelet boss'la ölçülür ve çöpe gider; rüzgâr levels.ts'te yoksa tasarımcı onu bellekte sarmalayıp doğrular, sonra
ana oturum yazmayı unutursa harita rüzgârsız oynanır. Tasarımcı rüzgâr isterse raporda değeri söyler, ana oturum levels.ts'e yazar ve
`audit-difficulty`, `verify-levels` ve **`verify-chase`**'i yeniden koşar: Erzincan'da -110 (hatta -80) karşı rüzgâr bölümü
yavaşlattı, Kangal bölümün sonunda yetişti; rüzgâr kaldırıldı, metinler yeniden yazıldı.

[Ortak çalışma düzenine](../../../CLAUDE.md#ortak-çalışma) göre aşağıdaki görevleri bağımsız dosyalara ayır.

- Harita ve final aynı kişide kalabilir. `level-designer` için `game/cities/<id>.ts` ile `game/finales/<id>.ts` dosyalarını,
  gerçek yerleri, tabela ve kişi sırasını, hatıra, pul ve nazar konumlarını paylaş. Kesin mekanik ölçüsünü ve çözücünün sınırlarını belirt.
  Derin su `W` yüzülür, `~` öldürür, `Z` donar. Harita değişince metinlere etkisini raporlat.
- Çizim için palet ve katmanlar (`art.ts`), hatıra (`enemyDraw.ts`), boss (`bossDraw.ts`, `bossFx.ts`,
  `public/images/boss/<city>.webp`), tezgâh ve simge (`render.ts`) ile zemin (`terrainDraw.ts`) sorumlularını ayır.
  Aynı dosyada birden çok şehir varsa tek kişi birleştirir. [Boss adını ve portresini](../../rules/boss.md) önceden eşleştir.
- Ana oturum kayıtları ve ortak dizileri toplar. Harita raporuna göre `levels.ts`, `content.en.ts` ve `features.ts` metinlerini eşleştirir.
  Her ajan kendi geçici dizininde çalışır, kimliği, değiştirdiği dosyaları ve ölçtüğü süreleri teslim eder.

## 4. Kanıt (hepsi OK olmadan şehir bitmedi)

**Kaçış denemesi:** harita bitince mekaniğin karosunu `scripts/skip-check.ts` `TOOL` tablosuna ekle ve `node scripts/run.mjs scripts/skip-check.ts <id>` koş: mekanik haritadan
kalkınca geçilen ana yol kesiti ("kaçılıyor") kestirmedir, kapatılır (Brugge'nin değirmeninde yelkenden dash bulmacayı atlatıyordu). Ritim tabelasının söylediği anı da dene: o anda çıkan geçebilmeli.

Önce çözücüsüz hızlı denetim, her turda (saniyeler): `npx tsx scripts/city-quick.ts <id ...>`: ölçüt, metin, meydan yolu, baş payı,
erişim, **tasarım** (bayrak, ok hattı, dikenli çukur, çözücü yoğunluğu) ve **benzerlik** (başka şehrin dizilimi kopyalandı mı); uyarılar
altta listelenir, `--ayrinti` hepsini basar. **Önce parça parça, sonda bir kez `verify-all`:** her parça yazılır yazılmaz
`npx tsx scripts/city-quick.ts <id> --parca <n>` (hızlı adımlar + o parçayı çözücüyle: bayraktan bayrağa zincir, sonraki parçaya var; tam ve zayıf oyuncu; saniyeler,
`--parca` tek başına bütün parçalar, doğrudan `node scripts/run.mjs scripts/verify-part.ts <id> [n] [--sure]`). Bütün parçalar yeşilken ağır doğrulama şehir başına BİR kez: `JOBS=2 HIZLI=1 OUT="$(mktemp -d)" bash scripts/verify-all.sh <id ...>`
(şehir × adım paralel; yalnız bir yanı değiştiysen `ADIMLAR=BOSS` gibi alt küme; takılan adım `ADIM_SURE` sonunda TIMEOUT yazar).
Ortam değişkenleri ve eşikler: `.claude/rules/verification.md`.
Çok zor ölçüt (17 Aralık 2026, `COK_ZOR_MIN`: 6 baca, 40 zamanlama, 7 tür, en çok 16 sütun düz yol; her parça tepeye dek kapalı, bulmacayla açılır) ve eski zorlu ölçüt (`ZORLU_MIN`) `city-check`te; düz yol uyarısı başladığı sütunu yazar.
`verify-prelude` (yalnız meydan yolunu yazarken) · `verify-levels` · `verify-respawn` · `verify-items` · `verify-enemies` · `verify-chase` · `audit-difficulty` ·
`audit-reach` · `bossbot` · `audit-clearance`. (`verify-respawn` artık her (bayrak, durum) çiftinden yalnız bir sonraki bayrağa dek çözer ve varışları
iş listesine ekler: kanıt aynı, süre haritanın bir katı değil, parça sayısı kadar küçük adımlar.)
Sonra `node scripts/run.mjs scripts/solver-time.ts <id>` (parça toplamı; tam harita yakınsamıyorsa da çalışır, eski kip `--tam`) → son satırdaki "meydan yolu dahil" toplam `game/medals.ts` `SOLVER_TIME`a (TASLAK yorumunu sil); bossbot'un "insan paylı" süresi → `BOSS_TIME`.
Metinler: `npx tsx scripts/check-text.ts <id>` (tabela/kişi sayısı, metinde geçen mekanik haritada var mı) ve `--hepsi` ile kişi sözlerine de göz at.
`npx tsx scripts/city-check.ts <id>` ile kalan taslakları ara. [Hedefli kontrolleri](../../../CLAUDE.md#hedefli-kontroller)
ajanlar görevlerinde, tam test ve derlemeyi ana oturum birleşik sürümde çalıştırır.
Kural listeleri (Sinir Bozucu fizikleri, Dash'siz) için `yeni-parca` 3. adımındaki tablo yeni şehirde de geçerli.

Yeni mekanik bir doğrulama botunu takarsa (bugün `verify-enemies` yükselen havada takıldı), haritayı değil botu düzelt:
bot da çözücüyle aynı durumlarda karar vermeli.

## 5. Görsel

- [Ekran turunda](../ekran-turu/SKILL.md) ana oturumun doğruladığı yerel sunucuyu ve portunu kullan.
  `node scripts/preview.cjs <id> start|arrival|boss|x,y out.png` ile ilgili konumu incele. Saate bağlı mekaniği iki ayrı anda karşılaştır.
- **Boyalı görünüm** (`.claude/rules/drawing.md` "Atmosfer"): gök çok soluk ya da her şey gri kaldıysa `sky` paletini doygunlaştır (ufuk beyaza
  değil ılık renge insin); arka plan katmanını düz tek renk bloklarla değil, açık-koyu iki üç tonla çiz.
- `node scripts/art/banners.cjs <id>` (şehir kartı ve kartpostal görseli). Çıkan `public/cities/<id>.webp`'yi aç, gerçekten o şehir mi bak. Kadrajı duvar kaplıyorsa `--yer=x,y` ile yolcuyu başka karoya koy (tabela, yıldız ve saklı boncuk görünmesin).
  Betik `assets/cities/<id>.png` kartpostalını da yazar: depoda izlenir, commit'e girer. Kartı harita, zemin ve boss bittikten **sonra**
  yeniden üret: çizer ajan TASLAK haritayla çektiyse kartta boş yol görünür.
- Paylaşım görselinde şehir sayısı değiştiyse `node scripts/art/icons.cjs --og` çıktısını incele. İlgisiz dosyaları koru.
- “Yolda Neler Değişti” için `mapVersion` değeri bir sürüm eski yerel kaydı `?debug` olmadan aç. Yeni şehirleri ve sürüm satırlarını denetle.

## 6. Yayın

[Yayın rehberini](../yayinla/SKILL.md) izle. Son doğrulama ve istenen tek commit ana oturumundur.

## Paralel şehir dalgası (birden çok şehir; 18 Aralık 2026 dalgasından)

1. **İskelet toplu** (ana oturum): `npx tsx scripts/new-city.ts --toplu dalga.json` (dosya biçimi `scripts/city-batch.ts`; ağaç kirliyse
   `--zorla`). Ardından `npx tsc --noEmit && npx tsx scripts/city-quick.ts <id ...>`.
2. **Boss kayıtları ve şehir geneli ayarlar** ajanlardan önce (bölüm 3).
3. **Ajanlar:** şehir başına bir `level-designer` (harita + o şehrin metni + madalya), 3-4 şehre bir `artist`. Aynı anda en çok çekirdek - 1 (bulutta 3) şehir
   ajanı çözücü koşsun; her brife: `JOBS=2`, kendi `OUT="$(mktemp -d)"`, ortak dosyada dar düzenleme, `pkill` ve `git checkout` yok,
   dev sunucusu 3101'de ortak (durdurma).
4. **Ajan rapordan önce:** `city-quick <id>` TEMİZ (tasarım + benzerlik uyarılarına baktı), kendi dosyalarında
   `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` temiz, `JOBS=2 HIZLI=1 … verify-all.sh <id>` 6/6, `SOLVER_TIME`/`BOSS_TIME`
   ölçülüp yazıldı, önizleme (`preview.cjs`) bakıldı. Rapor: değişen dosyalar, ölçümler, açıklar.
5. **Ana oturum birleştirir:** ortak dosyaların farkı, TR/EN, `npm run test:degisen`, `npm run build`, tek commit.

## Sık tuzaklar ve düzeltmeleri (ayrıntı: `lessons.md`, `.claude/rules/levels.md`)

| Belirti | Neden | Düzeltme |
|---|---|---|
| Çözücü dakikalarca sürüyor / zaman aşımı | Sarkaç halat + `M` aynı parçada, parçada 2'den çok sarkaç, anahtar/pul yol dışında | `tasarım` uyarısına bak; halatı ya da `M`'yi başka parçaya al, hedefi zorunlu yolun üstüne koy |
| `baş payı` FAIL | Çatlak taş hemen dikenin üstünde, ya da tarla gömülmemiş | Hendek 2 karo derin: çatlak taş, boş satır, en dipte diken |
| `erişim` FAIL | Toplanan şey dayanaksız (ritim taşı, platform yolu dışında) | Altına 3 yan / 4 yukarı menzilde zemin ya da tahta |
| `bayrak-*` hatası | Bayrak duvar oyuğunda, havada, tavan altında ya da baca içinde | Bayrağı bacanın girişinden önce, açık zemine al |
| `benzerlik` uyarı/FAIL | Başka şehrin parçası (ör. Kathmandu bacaları) kopyalandı | Parçayı şehrin kendi yerinden yeniden kur (11. madde) |
| `verify-all` tip adımında başkasının hatası | Paralel ajanın kullanılmayan değişkeni | HIZLI kipte uyarıdır; kendi dosyanı temiz bırak |
| Önizleme boş | Yanlış port ya da kare geçişte yakalandı | `preview.cjs` 3101'i kendisi bulur, boş kareyi yeniden dener; yine boşsa bir kez daha çalıştır |

Tarihli öğrenilenlerin tamamı (boss hamleleri, kural kanıtı, metin, ad, hikâye, arka plan katmanı…): [`lessons.md`](lessons.md).

## Bitti

Şehir ancak şunların hepsi çıktıyla gösterildiğinde biter; biri eksikse raporda "bitmedi" yazılır, çünkü yarım şehir canlıda oyuncuyu sıkıştırır:

- `npx tsx scripts/city-check.ts <id>` OK ve `grep -rn TASLAK game components lib README.md app .github` bu şehir için boş.
- `npx tsx scripts/city-quick.ts <id>` temiz (tasarım ve benzerlik uyarıları okunmuş, gerekçesiz uyarı yok).
- `JOBS=2 HIZLI=1 OUT="$(mktemp -d)" bash scripts/verify-all.sh <id>` her adımı ✓ (⏱ TIMEOUT geçti sayılmaz).
- Yol parçalarının toplamı ≤ 140 sn (`SOLVER_TIME`a meydan yolu dahil toplam yazılır) ve `BOSS_TIME` ≤ 45 sn ölçülüp `game/medals.ts`e yazıldı; `npx tsx scripts/check-text.ts <id>` temiz.
- Şehir kartı harita bittikten sonra üretildi ve açılıp bakıldı; en az bir masaüstü ve bir `--telefon` önizlemesi okundu.
- Birleşik sürümde `bash scripts/check.sh` geçti; `npm run build` ana oturumda koştu (yeni şehirde skor kartı derlemede üretilir).

## Kaçınılacak Hatalar

- 2026-12-03: Erzincan'da tasarımcı rüzgârı yalnız bellekte denedi, `levels.ts`e yazılmayınca harita rüzgârsız oynandı; şehir geneli ayarı ajanlardan önce ana oturum yazar.
- 2026-12-13: Jaipur'da derleme skor kartında kırıldı; yeni şehirde `npm run build` atlanmaz.
- 2026-12-18: on şehir ajanı `JOBS`suz koşunca makine yükü 35'e çıktı, şehir başına `verify-all` ~25 dk sürdü; ajan başına `JOBS=2`, kendi `OUT`.
- 2026-12-18: bir ajan ortak dosyayı Python'la baştan yazdı, paralel ajanın bloğu silindi; ortak dosyada yalnız `Edit`, düzenlemeden hemen önce yeniden oku.
- 2026-12-18: başka şehrin baca bloğu kopyalandı, `benzerlik` FAIL verdi; parça şehrin kendi yerinden kurulur.
