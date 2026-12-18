---
name: yeni-sehir
description: Sek-Sek'e bir veya daha fazla şehir eklerken araştırmayı, harita ve finali, boss çizimini, TR ve EN metinleri, sesleri, kayıt geçişini ve doğrulamayı birlikte planla.
argument-hint: "<şehir adı> [zorluk] [yeni mekanik fikri]"
---

# Yeni Şehir

Yeni şehir: $ARGUMENTS

Bu yol Balıkesir ve Elazığ (24 Kasım 2026), Adıyaman ile Kastamonu (26 Kasım 2026) eklenirken yürünüp sabitlendi; Manisa, Bolu ve Erzincan
(3 Aralık 2026) üç şehri tek sürümde, altı paralel ajanla ekledi; Tekirdağ, Gümüşhane ve Tunceli (3 Aralık 2026, akşam) aynı yolla, yanında içerik ajanıyla. Şehir,
`CLAUDE.md` "Bölüm ölçütleri"ndeki sekiz maddenin hepsi sağlanınca ve `npx tsx scripts/city-check.ts <id>` OK verince eklenmiş sayılır.
Bir şehir ~30 dosyaya dokunur. İskeleti `scripts/new-city.ts` yazar. Neyin eksik kaldığını `city-check` söyler.

## 0. Karar (sormadan ver, raporda gerekçele)

- **Zorlu bölüm zorunlu (15 Aralık 2026):** yeni şehir Zor ya da Çok Zor; bacalar (baca sekmesi) ve zamanlama ile kurulur,
  `game/challenge.ts` ölçer (`.claude/rules/bolumler.md` "Zorlu bölüm"). Hızlı yol: iskelet → boss kaydı → şehir başına bir
  `level-designer` (harita + o şehrin metin blokları + madalya) ve iki şehrin çizimi tek `artist`te, paralel; ana oturum birleştirir.

- **Şehir:** oyunda olmayan bir il seç (`LEVELS` id listesi: `npx tsx -e "import {LEVELS} from './game/levels'; console.log(LEVELS.map(l=>l.id).join(' '))"`).
  Şehri kendine has kılan dört gerçek yer seç (ana yolun dört parçası) ve meydan yolu için bir yer daha.
- **Zorluk:** etiket ve boss kademesi birlikte seçilir: Kolay → kademe 1, Orta → 2, Zor ve Çok Zor → 3.
- **Mekanik:** şehir yeni bir şey getirsin. Var olanlar: halat, teleferik, derin su, gelgit, ritim, nitro, sandık, rüzgâr, yükselen hava,
  donan su, havuz teyzesi (görüş + havlu), yüzen ada, iç mekân (`LevelDef.indoor`). **Yeni mekanik varsa önce `yeni-mekanik`**:
  sim, çözücü, test ve tasarım kuralı bitmeden şehrin haritası çizilmez (yarım mekanikle çizilen harita mekanik değişince baştan kurulur).
- **Hatıra, boss, insanlar:** hatıra şehrin bir yiyeceği ya da el işidir. Boss şehrin bir ayrıntısından doğar, dost hayvanla aynı tür olmaz.
  Dört şehir insanından ilki esnaftır ve şehrin ustasıdır; yanına tezgâh `s` konur. Kişi adları oyun genelinde tekrar etmez:
  `grep -rn "<Ad>" game/levels.ts game/finales game/signatures.ts game/extensions.ts game/cities game/stories` boş dönmeli.
  Bir adı yalnız tam adıyla değil, ilk adıyla da ara.
- **Bilgiler:** tarih ve sayı doğrulanmış olsun. Emin değilsen yuvarla ("12. yüzyılda", "yüzlerce tür").
- **Birlikte çalışan mekanik ve değişen şehir (18 Aralık 2026, kullanıcı):** parçaları kurmadan önce şehrin kombinasyon zincirini yaz
  (parça → hangi iki/üç mekanik birlikte, "önce düşün" anı nerede, parçanın mekânı ve kaplaması ne). Kurallar `bolumler.md` "Mekanikler
  birlikte çalışır", "Şehir tekdüze olmaz", "Altın kısa kalır". Boss yeni hamlelerden ve öfke evresinden birini taşır (`boss.md`).
- **Ad yazımı:** Türkçe metinde Türkçe ad (Kopenhag, Krakov, İsfahan), İngilizce metinde İngilizce ad (Copenhagen, Kraków, Isfahan);
  defter planındaki `name`/`nameEn` tek kaynaktır (`tests/books.test.ts` denetler).

## 1. İskelet: `scripts/new-city.ts` (ana oturum, bir komut)

```bash
npx tsx scripts/new-city.ts samsun --zorluk Zor --kuru     # önce ne yapacağını gör
npx tsx scripts/new-city.ts samsun --zorluk Zor            # yaz (81 ilden biriyse ad, plaka, konum scripts/iller.ts'ten)
npx tsx scripts/new-city.ts kahramanmaras --ad "Maraş" --sonra samsun   # adı değiştir; son şehir samsun değilse dur
npx tsc --noEmit && npx tsx scripts/city-check.ts samsun
```

Betik bütün kayıtları **TASLAK** işaretli, derlenen ve testleri geçen değerlerle yazar ve sonunda doldurulacakların listesini basar:
`types.ts` CityKey · `levels.ts` import + `LEVELS` kaydı + `DECOR_CYCLE` · `content.en.ts` · `cities/<id>.ts` ve `finales/<id>.ts`
taslak haritası + `finales/index.ts` · `art.ts` CITY + `buildLayers` case · `boss.ts` · `bossLines.ts` · `bossDraw.ts` PAINT ve `enemyDraw.ts`
KEEPSAKES (son şehrin çizimini ödünç alır) · `flagMoments.ts` · `features.ts` · `music.ts` SCALES · `terrainDraw.ts` LOOK · `render.ts` NEXT_CITY ·
`stories/<id>.ts` (ilk iki kişinin diyaloğu) + `index.ts` · `TurkeyMap` COORDS · `customLevel.ts` CITY_CODES (sona) · `medals.ts` taslak süre ·
`sim.test.ts` plaka · `storage.ts` MAP_VERSION + ORDERS · `cloud.test.ts` mapNews ·
`Game.tsx` RELEASE_NOTES + `ui.en.ts` · `layout.tsx`, `hakkinda`, `icons.cjs` sayıları · README satırı.

- **İki şehir tek sürümde:** ikinci şehirde betik MAP_VERSION'ı yeniden artırmaz (dalda `origin/main`'den büyükse "aynı sürüm"; `--surum yeni|ayni` ile zorla).
  "Bu Sürümde" notunu ilk şehrin satırında iki şehre göre yaz. İkinci çalıştırmada dosyalar kirli olduğu için `--zorla` gerekir.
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
  `public/resimler/boss/<city>.webp`), tezgâh ve simge (`render.ts`) ile zemin (`terrainDraw.ts`) sorumlularını ayır.
  Aynı dosyada birden çok şehir varsa tek kişi birleştirir. [Boss adını ve portresini](../../rules/boss.md) önceden eşleştir.
- Ana oturum kayıtları ve ortak dizileri toplar. Harita raporuna göre `levels.ts`, `content.en.ts` ve `features.ts` metinlerini eşleştirir.
  Her ajan kendi geçici dizininde çalışır, kimliği, değiştirdiği dosyaları ve ölçtüğü süreleri teslim eder.

## 3. Kanıt (hepsi OK olmadan şehir bitmedi)

Önce çözücüsüz hızlı denetim (saniyeler): `npx tsx scripts/sehir-hizli.ts <id ...>` (ölçüt, metin, meydan yolu, baş payı; ayrıntı `--ayrinti`).
Sonra tek komut: `HIZLI=1 OUT="$(mktemp -d)" bash scripts/verify-all.sh <id ...>` (şehir × adım paralel, tek şehirde de bütün çekirdekler).
Çok zor ölçüt (17 Aralık 2026, `COK_ZOR_MIN`: 6 baca, 40 zamanlama, 7 tür, en çok 16 sütun düz yol; her parça tepeye dek kapalı, bulmacayla açılır) ve eski zorlu ölçüt (`ZORLU_MIN`) `city-check`te; düz yol uyarısı başladığı sütunu yazar.
`verify-prelude` (yalnız meydan yolunu yazarken) · `verify-levels` · `verify-respawn` · `verify-items` · `verify-enemies` · `verify-chase` · `audit-difficulty` ·
`audit-reach` · `bossbot` · `audit-clearance`.
Sonra `npx tsx scripts/solver-time.ts <id>` → `game/medals.ts` `SOLVER_TIME` (TASLAK yorumunu sil); bossbot'un "insan paylı" süresi → `BOSS_TIME`.
Metinler: `npx tsx scripts/check-text.ts <id>` (tabela/kişi sayısı, metinde geçen mekanik haritada var mı) ve `--hepsi` ile kişi sözlerine de göz at.
`npx tsx scripts/city-check.ts <id>` ile kalan taslakları ara. [Hedefli kontrolleri](../../../CLAUDE.md#hedefli-kontroller)
ajanlar görevlerinde, tam test ve derlemeyi ana oturum birleşik sürümde çalıştırır.
Kural listeleri (Sinir Bozucu fizikleri, Dash'siz) için `yeni-parca` 3. adımındaki tablo yeni şehirde de geçerli.

Yeni mekanik bir doğrulama botunu takarsa (bugün `verify-enemies` yükselen havada takıldı), haritayı değil botu düzelt:
bot da çözücüyle aynı durumlarda karar vermeli.

## 4. Görsel

- [Ekran turunda](../ekran-turu/SKILL.md) ana oturumun doğruladığı yerel sunucuyu ve portunu kullan.
  `node scripts/preview.cjs <id> start|arrival|boss|x,y out.png` ile ilgili konumu incele. Saate bağlı mekaniği iki ayrı anda karşılaştır.
- **Boyalı görünüm** (`.claude/rules/cizim.md` "Atmosfer"): gök çok soluk ya da her şey gri kaldıysa `sky` paletini doygunlaştır (ufuk beyaza
  değil ılık renge insin); arka plan katmanını düz tek renk bloklarla değil, açık-koyu iki üç tonla çiz.
- `node scripts/art/banners.cjs <id>` (şehir kartı ve kartpostal görseli). Çıkan `public/sehirler/<id>.webp`'yi aç, gerçekten o şehir mi bak.
  Betik `assets/cities/<id>.png` kartpostalını da yazar: depoda izlenir, commit'e girer. Kartı harita, zemin ve boss bittikten **sonra**
  yeniden üret: çizer ajan TASLAK haritayla çektiyse kartta boş yol görünür.
- Paylaşım görselinde şehir sayısı değiştiyse `node scripts/art/icons.cjs --og` çıktısını incele. İlgisiz dosyaları koru.
- “Yolda Neler Değişti” için `mapVersion` değeri bir sürüm eski yerel kaydı `?debug` olmadan aç. Yeni şehirleri ve sürüm satırlarını denetle.

## 5. Yayın

[Yayın rehberini](../yayinla/SKILL.md) izle. Son doğrulama ve istenen tek commit ana oturumundur.

## Öğrenilenler

- **Yeni boss yeni hamle ya da öfke evresi taşır (18 Aralık 2026).** Sekiz hareketin yanında dört yeni hamle var: `shield` (iki plakaya basınca
  kırılan kalkan; mantık), `summon` (iki yardımcı: ez ya da kaç), `quake` (çöken zemin parçaları: sahanlığa çık, arena sahanlığı otomatik),
  `teleport` (işaretli yere ışınlanır, iner, şok dalgası). Ayrıca `BossDef.fury`: can yarıya inince öfke evresi (hızlanır, listeye bu hamle
  eklenir). Yeni şehrin boss'u bunlardan en az birini taşır (Kolay şehirde değil); şehir fikrine göre: kalkan/zırh/kubbe/kapı → `shield`;
  sürü/kalabalık/yavru/arı → `summon`; deprem/çökme/buz/zemin → `quake`; ışık/ayna/duman/tüy → `teleport`. Tabela kalıbı, süreler ve botların
  geçici denemesi (`MOVES=… FURY=… TIER=… HP=… npx tsx scripts/bossbot.ts <şehir>`) `.claude/rules/boss.md` "Dört yeni hamle". `BOSS_TIME` ≤ 45 sn.
- **Boss'un sekiz hareketi var (5 Aralık 2026).** Eski beşine (`charge`, `dive`, `hop`, `burrow`, `throw`) üç yenisi eklendi:
  `sweep` (yere vurur, iki yana yerden dalga: üstünden atlanır), `rain` (yerde parlayan sütunlara gökten nesne düşer: çekilinir),
  `volley` (üç yüksek kavisli mermi aynı anda, yerleri işaretle belli: aralarında durulur). Yeni şehrin boss'unu şehrin fikrine göre
  seç: davul, çığ, dalga, deprem → `sweep`; balon, bulut, ağaç, kale burcu, buz sarkıtı → `rain`; tezgâh, kazan, mancınık, yemek
  savuran → `volley`. Arenanın sahanlığı `moves[0]`a bağlıdır (`charge` ise sahanlık): yeni hareketi ilk sıraya koyma, ikinci ya da
  üçüncü cana ver. Tabelada (`taunt`) kaçışı söyle ("yerden dalga gelir, üstünden atla", "yerde parlayan yerden çekil", "işaretlerin
  arasında dur"); mermi rengi `game/bossFx.ts` SHOT tablosuna (ön tamponda değil). Kanıt: `bossbot` dört bot, `verify-rush kabus|cifte <id>`.

- **Kural kanıtı yeni şehirde `--hepsi` ister (4 Aralık 2026).** `verify-rage.ts <kural> <şehir>` yalnız o kuralın listesindeki şehirleri dener;
  listede olmayan yeni şehri sessizce atlar ve hiçbir şey yazmaz. Yeni şehirde `npx tsx scripts/verify-rage.ts kanatli <id> --hepsi` gibi koş,
  OK verenleri listeye (`POWER_PROVEN`, `RAGE_PROVEN`…) yaz. Haritası değişen şehirde de yeniden koş.
- **Uçuş, hız ve süzülüş yeni şehirlerde de (4 Aralık 2026, kullanıcı).** Tüy (`4`), kanat halkası (`9`), termal (`V`) ve nitro (`T`, yalnız
  isteğe bağlı kestirme) ikinci defter şehirlerinin ana yolunda da kullanılır; metni (tabela, kişi, giriş, `features.ts`) haritadan sonra güncelle, madalyayı yeniden ölç.
- **Metin haritadan sonra.** Tabela, kişi, laf (quips), giriş, not ve `features.ts` metnini harita bittikten sonra haritaya göre gözden geçir.
  Metinde geçen mekanik haritada yoksa metin yalan söyler: Adıyaman'ın ilk metni "rüzgâr karşından eser" diyordu, haritada rüzgâr yoktu.
  `check-text` bunu yakalar; kişi sözlerini `--hepsi` ile gözden geçir.
- **Yeni mekanik önce, şehir sonra.** Mekanik yarımken çizilen harita kural değişince bozulur (Kastamonu'nun şelalesi).
- Termal, donan su, gelgit gibi saate bağlı mekanik çözücüyü yavaşlatır. Bölgeleri dar tut: Elazığ'ın ilk meydan yolunda havuz geniş ve derindi, çözücü 5 dk sürdü ve zayıf oyuncu takıldı.
- Pul ve nazarın yeri çözücüyü çok etkiler: bir karo kaydırmak 220 sn'yi 1,6 sn'ye indirdi.
- Zor ve Çok Zor şehirde verify-levels birkaç dakika sürebilir; CI yalnız değişen şehri denetler (tek iş, 60 dk), o yüzden önce yerelde tam koş.
- **Üç şehir tek sürümde (3 Aralık 2026):** ilk şehir `--surum` vermeden (yeni sürüm), sonrakiler `--sonra <önceki> --surum ayni --zorla`.
- Taslak harita `hints` sayısıyla uyuşmasa da derlenir (`addFinale` boşlukla doldurur). Sayıların birebir tuttuğunu `city-check` ve `check-text` söyler.
- **Harita ve içerik uyumu**
  - **Boss'u bossbot ile hemen ölç.** Gümüşhane'nin Maden Vagonu (tier 3, speed 1.15, w 28) "insan paylı" 220 sn ve 10 düşüş verdi; hız
    1,05'e inince 74 sn. Kardeş şehirlerin `BOSS_TIME`'ı (Bolu 67, Erzincan 82) ölçüdür; iki katını aşan boss'un hızını düşür.
  - **Kişi sırası haritadan gelir.** Pul çoğu zaman birinci parçada çıkıyor: "3. kişi pulu söyler" kalıbı tutmaz, pul ipucunu 1. ya da 2.
    kişiye ya da 2. tabelaya ver. Kişi adlarını haritadan önce seçip Hikâye diyaloglarını yazdıysan, kişinin durduğu yere uyması için
    adı/mesleği sonradan düzelt (Gümüşhane'de "Mağara Rehberi" Santa'da kaldı, "Harabe Rehberi" oldu).
  - **Ad seçerken bütün depoda ara:** `grep -rn "<Ad>" game lib components` (yalnız levels/finales değil; çok ad çoktan kullanılmış).
  - **Düşman harfi şehrin türüyle çizilir.** Tasarımcı `e`'yi "yaban domuzu" diye raporlasa da `art.ts` `enemyGround` Tekirdağ'da yengeçtir:
    tabela metnini art.ts'teki türe göre yaz. Dost hayvan/hatıra ile çakışan düşman türünü değiştir (Tunceli: bal şehri, uçan düşman arı → kuzgun).
  - **check-text "rüzgâr" sözcüğünü mekanik sayar:** rüzgârsız şehirde "rüzgâr gülü" de yazma ("taş kaide" gibi kur).
  - **Doğrulayıcıyı yavaşlatan şey çoğu zaman pul:** derin suyun ortasındaki ya da dalılan cepteki pul `verify-items`/`verify-levels`'ı
    dakikalarca uzattı (9 dk → 8 sn, 8,5 dk → 25 sn); pulu kıyıya ya da yolun yanındaki `%` cebine koy.
  - **Duvar sekmesi bacası düz zeminden 3 karo** (4 karoyu zayıf oyuncu çıkamadı; Manisa'da yandaki seki sayesinde geçiyor).
  - Hikâyeyi haritayla eş zamanlı yazabilirsin. Tabela ve kişi sözlerini harita tamamlanınca yeniden karşılaştır.
  - Donan suya bitişik gizli cep yapma (çözücü `frostHold`'u görmez; `bolumler.md`).
- **Birden çok şehri birlikte eklerken**
  - **Kanıt listesi tarih zincirini kaydırır.** RAGE_PROVEN Haftanın Etkinliği havuzunu besler: yeni şehri doğrudan eklemek geçmiş haftaların
    seçimini değiştirir. `lib/gorevler.ts` `LATE_CITIES` / `LATE_CITY_FROM` kapısıyla ekle; CHALLENGES'a kesit ekleme (günlük, turnuva, Gezgin, Kum Saati kayar).
  - **Çözücü sağa açgözlüdür.** Yolun dışında (halatla çıkılan dal, geri dönülen oyuk, sekinin dibindeki cep) kalan hatıra ya da pul
    `verify-levels`/`verify-items`'ın bütün bütçesini yakar (Düzce 10-13 dk → saniyeler). Hedefi zorunlu yolun üstüne al ("tünelin içinde
    basamak taşı, tavanda niş" kalıbı, Bilecik). 10 karoluk zorunlu tüy uçuşu `verify-enemies` tam botunda sınırda: 8 karo + tüyün yanında bayrak.
  - **Meydan yolunun son bayrağı arenanın bayrağına yakın olmasın:** `finales/index.ts` arenanın önüne kendi bayrağını koyar; meydan yolunun
    sağ ucundaki `F` ona 7-8 karo kalıp "iki bayrak en az 12 karo" testini düşürdü (Osmaniye, Kırşehir). Son bayrağı odanın ortasına koy, aralık 75'i de aşmasın.
  - **`look: 'usta'` bıyıklı erkek çizilir.** Kadın usta (Gaye Usta, Selma Usta…) `look: 'teyze'` olur; şartnamede kişinin cinsiyetini yaz.
  - **Hikâye soruları:** "Bu işi kimden öğrendiniz?", "Bu tezgâh ne zamandan beri burada?" gibi kalıplar çoktan kullanılmış; `tests/story.test.ts`
    aynı cümleyi yakalar, şehre özgü soru yaz.
  - Göletin ortasındaki tek satırlık taşın altında 1 karoluk su koridoru kalır ("alçak koridorlar" testi): taşı göl dibine dek uzat.
- **Arka plan katmanı yüksek çözünürlükte kurulur (5 Aralık 2026, görsel revizyon).** `buildLayers(city, k)` oyunda 2 katta çalışır:
  `rect` 1/k piksele oturur, `disc` gerçek yay olur. Yeni şehrin katmanında yamaç ve eğimi kesirli hesapla (`hills` gibi), daireyi
  `disc` ile çiz; tam sayılı döngüyle piksel piksel dizilen basamak (çatı, dokulu yamaç) oyunda basamaklı kalır. Sokak süsü ve
  tezgâh yine `rect`/`disc` ile yazılır, keskinleşme `prop()` ile kendiliğinden gelir (kural: `.claude/rules/cizim.md` "Keskin arka plan").
