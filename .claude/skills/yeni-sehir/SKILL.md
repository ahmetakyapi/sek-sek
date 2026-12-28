---
name: yeni-sehir
description: Sek-Sek'e Türkiye'den bir ya da daha çok il (şehir) ekle — araştırma, iskelet, harita ve final, boss, çizim, TR ve EN metin, ses, kayıt ve doğrulama birlikte. "Yeni şehir ekle", "Samsun'u ekle", "üç yeni il", "şehir dalgası" dendiğinde kullan. Yurt dışı defteri (Avrupa, Amerika, Asya) için `yeni-dunya-sehri`, var olan şehre bölüm için `yeni-parca`, parkur için `yeni-parkur`.
argument-hint: "<şehir adı> [zorluk] [yeni mekanik fikri]"
---

# Yeni Şehir

Yeni şehir: $ARGUMENTS

Bu yol Balıkesir ve Elazığ (24 Kasım 2026), Adıyaman ile Kastamonu (26 Kasım 2026) eklenirken yürünüp sabitlendi; Manisa, Bolu ve Erzincan
(3 Aralık 2026) üç şehri tek sürümde, altı paralel ajanla ekledi; Tekirdağ, Gümüşhane ve Tunceli (3 Aralık 2026, akşam) aynı yolla, yanında içerik ajanıyla. Şehir,
`CLAUDE.md` "Bölüm ölçütleri"ndeki on üç maddenin hepsi sağlanınca ve `npx tsx scripts/city-check.ts <id>` OK verince eklenmiş sayılır.
Bir şehir ~30 dosyaya dokunur. İskeleti `scripts/new-city.ts` yazar. Neyin eksik kaldığını `city-check` söyler.

## 0. Karar (sormadan ver, raporda gerekçele)

- **Zorlu bölüm zorunlu:** yeni şehir Çok Zor; bacalar (baca sekmesi) ve zamanlama ile kurulur, `game/challenge.ts` ölçer
  (`.claude/rules/levels.md` "Zorlu bölüm", "Çok zor kademe"). Birden çok şehir: aşağıdaki "Paralel şehir dalgası".

- **Şehir:** oyunda olmayan bir il seç (`LEVELS` id listesi: `npx tsx -e "import {LEVELS} from './game/levels'; console.log(LEVELS.map(l=>l.id).join(' '))"`).
  Şehri kendine has kılan en az altı gerçek yer seç (ana yol en az 6 parça, CLAUDE.md 12. madde; her parçanın kendi kaplaması `PART_LOOKS`) ve meydan yolu için bir yer daha.
- **Zorluk:** her yeni şehir Çok Zor, boss kademesi 3 (`new-city.ts` başka zorluk kabul etmez; CLAUDE.md 10-12. maddeler).
- **Mekanik (zorunlu, kullanıcı söylemese de; CLAUDE.md 13. madde):** her şehir oyunda hiç olmayan kendi mekaniğini getirir. Var olanlar (tamamı `levels.md` lejantında): halat, teleferik, derin su, gelgit, ritim, nitro, sandık, rüzgâr, yükselen hava,
  donan su, havuz teyzesi (görüş + havlu), yüzen ada, iç mekân (`LevelDef.indoor`). **Yeni mekanik varsa önce `yeni-mekanik`**:
  sim, çözücü, test ve tasarım kuralı bitmeden şehrin haritası çizilmez (yarım mekanikle çizilen harita mekanik değişince baştan kurulur).
- **Şehrin beş yeniliği (zorunlu; CLAUDE.md 13. madde):** kendi mekaniği, kendi süs ve canlı ayrıntısı, kendi özelliği (`game/features.ts`), mekaniğini sınayan
  kendi mücadelesi, az bilinen doğrulanmış bilgileri. Karar aşamasında beşini de bir satırda yaz; biri boşsa şehir başlamaz.
- **Hatıra, boss, insanlar:** hatıra şehrin bir yiyeceği ya da el işidir. Boss şehrin bir ayrıntısından doğar, dost hayvanla aynı tür olmaz.
  Dört şehir insanından ilki esnaftır ve şehrin ustasıdır; yanına tezgâh `s` konur. Kişi adları oyun genelinde tekrar etmez:
  `grep -rn "<Ad>" game/levels.ts game/finales game/signatures.ts game/extensions.ts game/cities game/stories` boş dönmeli.
  Bir adı yalnız tam adıyla değil, ilk adıyla da ara.
- **Bilgiler:** tarih ve sayı doğrulanmış olsun. Emin değilsen yuvarla ("12. yüzyılda", "yüzlerce tür").
- **Birlikte çalışan mekanik ve değişen şehir (18 Aralık 2026, kullanıcı):** parçaları kurmadan önce şehrin kombinasyon zincirini yaz
  (parça → hangi iki/üç mekanik birlikte, "önce düşün" anı nerede, parçanın mekânı ve kaplaması ne). Kurallar `levels.md` "Mekanikler
  birlikte çalışır", "Şehir tekdüze olmaz", "Altın kısa kalır". Boss yeni hamlelerden ve öfke evresinden birini taşır (`boss.md`).
- **Ad yazımı:** Türkçe metinde Türkçe ad (Kopenhag, Krakov, İsfahan), İngilizce metinde İngilizce ad (Copenhagen, Kraków, Isfahan);
  defter planındaki `name`/`nameEn` tek kaynaktır (`tests/books.test.ts` denetler).

## 1. İskelet: `scripts/new-city.ts` (ana oturum, bir komut)

```bash
npx tsx scripts/new-city.ts samsun --kuru                  # önce ne yapacağını gör
npx tsx scripts/new-city.ts samsun                         # yaz (81 ilden biriyse ad, plaka, konum scripts/provinces.ts'ten)
npx tsx scripts/new-city.ts kahramanmaras --ad "Maraş" --sonra samsun   # adı değiştir; son şehir samsun değilse dur
npx tsx scripts/new-city.ts --toplu dalga.json             # birden çok şehir tek komutta (JSON ya da TSV; alanlar bayrak adları)
npx tsc --noEmit && npx tsx scripts/city-quick.ts samsun  # TASLAK kaldıkça "ölçüt" FAIL beklenir: doldurulacakların listesi
```

Betik bütün kayıtları **TASLAK** işaretli, derlenen ve testleri geçen değerlerle yazar ve sonunda doldurulacakların listesini basar:
`types.ts` CityKey · `levels.ts` import + `LEVELS` kaydı + `DECOR_CYCLE` · `content.en.ts` · `cities/<id>.ts` ve `finales/<id>.ts`
taslak haritası + `finales/index.ts` · `art.ts` CITY + `buildLayers` case · `boss.ts` · `bossLines.ts` · `bossDraw.ts` PAINT ve `enemyDraw.ts`
KEEPSAKES (son şehrin çizimini ödünç alır) · `flagMoments.ts` · `features.ts` · `music.ts` SCALES · `terrainDraw.ts` LOOK · `render.ts` NEXT_CITY ·
`stories/<id>.ts` (ilk iki kişinin diyaloğu) + `index.ts` · `TurkeyMap` COORDS · `customLevel.ts` CITY_CODES (sona) · `medals.ts` taslak süre ·
`sim.test.ts` plaka · `storage.ts` MAP_VERSION + ORDERS · `cloud.test.ts` mapNews ·
`lib/releaseNotes.ts` RELEASE_NOTES + `ui.en.ts` · `layout.tsx`, `hakkinda`, `icons.cjs` sayıları · README satırı.

- **İki şehir tek sürümde:** ikinci şehirde betik MAP_VERSION'ı yeniden artırmaz (dalda `origin/main`'den büyükse "aynı sürüm"; `--surum yeni|ayni` ile zorla).
  "Yenilikler" notunu ilk şehrin satırında iki şehre göre yaz. `--toplu` ile sonraki şehirler `--zorla`'yı kendisi alır; tek tek
  çalıştırırsan ikinci şehirde dosyalar kirli olduğu için `--zorla` gerekir.
- **İdempotent:** şehir varsa dokunmaz. Bir çapa bulunamazsa hiçbir dosya yazılmaz, hangi çapanın kaydığı söylenir: betiği düzelt, elle yazma.
- Geri alma gerekiyorsa yalnız bu görevdeki taslak farklarını ayır. Paylaşılan ağaçta betiğin önerdiği toplu geri alma başka değişiklikleri de silebilir.
- Doldurulacakları bul: `grep -rn TASLAK game components lib README.md app .github`. `city-check` TASLAK kalan her tabloyu ve dosyayı FAIL sayar.

## 2. Paralel iş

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

## 3. Kanıt (hepsi OK olmadan şehir bitmedi)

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
Sonra `node scripts/run.mjs scripts/solver-time.ts <id>` (parça toplamı; tam harita yakınsamıyorsa da çalışır, eski kip `--tam`) → `game/medals.ts` `SOLVER_TIME` (TASLAK yorumunu sil); bossbot'un "insan paylı" süresi → `BOSS_TIME`.
Metinler: `npx tsx scripts/check-text.ts <id>` (tabela/kişi sayısı, metinde geçen mekanik haritada var mı) ve `--hepsi` ile kişi sözlerine de göz at.
`npx tsx scripts/city-check.ts <id>` ile kalan taslakları ara. [Hedefli kontrolleri](../../../CLAUDE.md#hedefli-kontroller)
ajanlar görevlerinde, tam test ve derlemeyi ana oturum birleşik sürümde çalıştırır.
Kural listeleri (Sinir Bozucu fizikleri, Dash'siz) için `yeni-parca` 3. adımındaki tablo yeni şehirde de geçerli.

Yeni mekanik bir doğrulama botunu takarsa (bugün `verify-enemies` yükselen havada takıldı), haritayı değil botu düzelt:
bot da çözücüyle aynı durumlarda karar vermeli.

## 4. Görsel

- [Ekran turunda](../ekran-turu/SKILL.md) ana oturumun doğruladığı yerel sunucuyu ve portunu kullan.
  `node scripts/preview.cjs <id> start|arrival|boss|x,y out.png` ile ilgili konumu incele. Saate bağlı mekaniği iki ayrı anda karşılaştır.
- **Boyalı görünüm** (`.claude/rules/drawing.md` "Atmosfer"): gök çok soluk ya da her şey gri kaldıysa `sky` paletini doygunlaştır (ufuk beyaza
  değil ılık renge insin); arka plan katmanını düz tek renk bloklarla değil, açık-koyu iki üç tonla çiz.
- `node scripts/art/banners.cjs <id>` (şehir kartı ve kartpostal görseli). Çıkan `public/cities/<id>.webp`'yi aç, gerçekten o şehir mi bak. Kadrajı duvar kaplıyorsa `--yer=x,y` ile yolcuyu başka karoya koy (tabela, yıldız ve saklı boncuk görünmesin).
  Betik `assets/cities/<id>.png` kartpostalını da yazar: depoda izlenir, commit'e girer. Kartı harita, zemin ve boss bittikten **sonra**
  yeniden üret: çizer ajan TASLAK haritayla çektiyse kartta boş yol görünür.
- Paylaşım görselinde şehir sayısı değiştiyse `node scripts/art/icons.cjs --og` çıktısını incele. İlgisiz dosyaları koru.
- “Yolda Neler Değişti” için `mapVersion` değeri bir sürüm eski yerel kaydı `?debug` olmadan aç. Yeni şehirleri ve sürüm satırlarını denetle.

## 5. Yayın

[Yayın rehberini](../yayinla/SKILL.md) izle. Son doğrulama ve istenen tek commit ana oturumundur.

## Paralel şehir dalgası (birden çok şehir; 18 Aralık 2026 dalgasından)

1. **İskelet toplu** (ana oturum): `npx tsx scripts/new-city.ts --toplu dalga.json` (dosya biçimi `scripts/city-batch.ts`; ağaç kirliyse
   `--zorla`). Ardından `npx tsc --noEmit && npx tsx scripts/city-quick.ts <id ...>`.
2. **Boss kayıtları ve şehir geneli ayarlar** ajanlardan önce (bölüm 2).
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
- `SOLVER_TIME` ≤ 140 sn ve `BOSS_TIME` ≤ 45 sn ölçülüp `game/medals.ts`e yazıldı; `npx tsx scripts/check-text.ts <id>` temiz.
- Şehir kartı harita bittikten sonra üretildi ve açılıp bakıldı; en az bir masaüstü ve bir `--telefon` önizlemesi okundu.
- Birleşik sürümde `bash scripts/check.sh` geçti; `npm run build` ana oturumda koştu (yeni şehirde skor kartı derlemede üretilir).

## Kaçınılacak Hatalar

- 2026-12-03: Erzincan'da tasarımcı rüzgârı yalnız bellekte denedi, `levels.ts`e yazılmayınca harita rüzgârsız oynandı; şehir geneli ayarı ajanlardan önce ana oturum yazar.
- 2026-12-13: Jaipur'da derleme skor kartında kırıldı; yeni şehirde `npm run build` atlanmaz.
- 2026-12-18: on şehir ajanı `JOBS`suz koşunca makine yükü 35'e çıktı, şehir başına `verify-all` ~25 dk sürdü; ajan başına `JOBS=2`, kendi `OUT`.
- 2026-12-18: bir ajan ortak dosyayı Python'la baştan yazdı, paralel ajanın bloğu silindi; ortak dosyada yalnız `Edit`, düzenlemeden hemen önce yeniden oku.
- 2026-12-18: başka şehrin baca bloğu kopyalandı, `benzerlik` FAIL verdi; parça şehrin kendi yerinden kurulur.
