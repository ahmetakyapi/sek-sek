---
name: yeni-sehir
description: Sek-Sek'e yeni şehir ekle, baştan sona: araştırma, iskelet, harita, meydan yolu, boss, çizim, ses, metin (TR+EN), hikâye diyaloğu, kayıt geçişi, doğrulama ve yayın. "Yeni şehir ekle", "X şehrini yap", "iki şehir daha" dendiğinde kullan. Argüman: şehir adı(ları), isteğe bağlı zorluk.
argument-hint: "<şehir adı> [zorluk] [yeni mekanik fikri]"
---

# Yeni Şehir

Yeni şehir: $ARGUMENTS

Bu yol Balıkesir ve Elazığ (24 Kasım 2026), Adıyaman ile Kastamonu (26 Kasım 2026) eklenirken yürünüp sabitlendi; Manisa, Bolu ve Erzincan
(3 Aralık 2026) üç şehri tek sürümde, altı paralel ajanla ekledi; Tekirdağ, Gümüşhane ve Tunceli (3 Aralık 2026, akşam) aynı yolla, yanında içerik ajanıyla. Şehir,
`CLAUDE.md` "Bölüm ölçütleri"ndeki sekiz maddenin hepsi sağlanınca ve `npx tsx scripts/city-check.ts <id>` OK verince eklenmiş sayılır.
Bir şehir ~30 dosyaya dokunur. İskeleti `scripts/new-city.ts` yazar. Neyin eksik kaldığını `city-check` söyler.

## 0. Karar (sormadan ver, raporda gerekçele)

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
`ci.yml` matris (Zor/Çok Zor'da 75 dk listesi) · `sim.test.ts` plaka · `storage.ts` MAP_VERSION + ORDERS · `cloud.test.ts` mapNews ·
`Game.tsx` RELEASE_NOTES + `ui.en.ts` · `layout.tsx`, `hakkinda`, `icons.cjs` sayıları · README satırı.

- **İki şehir tek sürümde:** ikinci şehirde betik MAP_VERSION'ı yeniden artırmaz (dalda `origin/main`'den büyükse "aynı sürüm"; `--surum yeni|ayni` ile zorla).
  "Bu Sürümde" notunu ilk şehrin satırında iki şehre göre yaz. İkinci çalıştırmada dosyalar kirli olduğu için `--zorla` gerekir.
- **İdempotent:** şehir varsa dokunmaz. Bir çapa bulunamazsa hiçbir dosya yazılmaz, hangi çapanın kaydığı söylenir: betiği düzelt, elle yazma.
- **Geri almak:** betik sonunda tam `git checkout -- … && rm …` komutunu basar (temiz ağaçta çalıştırılmalı; kirliyse `--zorla` ister).
- Doldurulacakları bul: `grep -rn TASLAK game components lib README.md app .github`. `city-check` TASLAK kalan her tabloyu ve dosyayı FAIL sayar.

## 2. Paralel iş (ajanlar arka planda; ana oturum bu sırada metinlere, testlere, kayıtlara bakar)

**Ajanları açmadan önce ana oturum** `game/boss.ts` kaydını (ad, hareketler, `tier`, kutu `w/h`, taunt) ve şehir geneli ayarları
(`LevelDef.wind`, `indoor`) yazar: tasarımcı yalnız harita dosyalarına dokunur, bunları değiştiremez. Boss TASLAK kalırsa tasarımcının
bossbot süreleri iskelet boss'la ölçülür ve çöpe gider; rüzgâr levels.ts'te yoksa tasarımcı onu bellekte sarmalayıp doğrular, sonra
ana oturum yazmayı unutursa harita rüzgârsız oynanır. Tasarımcı rüzgâr isterse raporda değeri söyler, ana oturum levels.ts'e yazar ve
`audit-difficulty`, `verify-levels` ve **`verify-chase`**'i yeniden koşar: Erzincan'da -110 (hatta -80) karşı rüzgâr bölümü
yavaşlattı, Kangal bölümün sonunda yetişti; rüzgâr kaldırıldı, metinler yeniden yazıldı.

Her şehre bir **`level-designer`** ve iki şehre birlikte tek bir **`artist`** ajanı aç, hepsini aynı mesajda.
Görev tanımı ajanın tek bağlamıdır. İçine şunları yaz:
- dokunabileceği dosyalar (tasarımcı yalnız `game/cities/<id>.ts` ve `game/finales/<id>.ts`). Ortak dosyalara dokunmaz, metin değişikliği önerir.
- **paylaşılan dosyada `Write` değil `Edit`** (art.ts, render.ts, bossDraw.ts, enemyDraw.ts): iki ajan aynı dosyayı `Write` ile baştan yazarsa birinin işi kaybolur.
- parça parça ne anlatılacağı: tabela ve kişi sırası, hatıranın, pulun ve nazarın tarifi (kişi metinleriyle aynı)
- yeni mekaniğin **kesin tasarım kuralı**: sabitler (süre, hız, mesafe), çözücünün onu nasıl gördüğü, `CLAUDE.md` / `.claude/rules/bolumler.md`'deki
  ölçü (ör. "termalin en üst V satırı inilecek taşın yürüme satırından en az bir satır yukarıda", "havuzun üstü kıyıyla aynı hizada"). Ajan bunu tahmin etmez.
- bütün doğrulama listesi (aşağıda 3) ve "commit atma"
- **kendi scratchpad alt klasörü** (`<scratchpad>/<id>_ld/`, `<scratchpad>/artist_<iş>/`): scratchpad bütün ajanlarda ortaktır.
  3 Aralık'ta bir ajan öbürünün `gen.py`'sini ezdi ve çalıştırdı, başka biri ortak klasörü temizleyip çizerin dosyalarını sildi.
- lejantı doğru ver: derin su `W` (yüzülür), `~` öldüren sudur; donan su `Z`. Görev tanımındaki yanlış karakteri ajan sorgusuz kullanabilir.
- makinede çekirdek az ise (`nproc`) doğrulamayı `xargs -P 2` ile sınırla: 4 çekirdekte altı ajan ~15-17 dk'da bitirdi.
- **çizer ajanı:** `art.ts` katmanları ve palet, `enemyDraw.ts` `KEEPSAKES` (hatıra), `bossDraw.ts` `PAINT` (boss), `render.ts` tezgâh `s` ve simge `z`
  (`case '<son şehir>'` bloklarının yanına), `terrainDraw.ts` LOOK. TASLAK satırlarını kaldırmak onun işi. Önizleme için **boş bir port** ver (3103 gibi).
  3100'de başka oturumdan kalmış eski sunucu olabilir.

Ajan raporu kanıt değildir: ajan bitince değişen dosyaları ve doğrulamaları kendin koş. Ara kayıt (wip commit) alırken ajan hâlâ
çalışıyorsa onun yarım dosyası da kayda girer: ara kaydı ajanlar bitince al ya da yalnız kendi dosyalarını `git add` et.

## 3. Kanıt (hepsi OK olmadan şehir bitmedi)

Şehir başına, ayrı süreçlerde paralel (`xargs -P 6`):
`verify-prelude` · `verify-levels` · `verify-respawn` · `verify-items` · `verify-enemies` · `verify-chase` · `audit-difficulty` ·
`audit-reach` · `bossbot` · `audit-clearance`.
Sonra `npx tsx scripts/solver-time.ts <id>` → `game/medals.ts` `SOLVER_TIME` (TASLAK yorumunu sil); bossbot'un "insan paylı" süresi → `BOSS_TIME`.
Metinler: `npx tsx scripts/check-text.ts <id>` (tabela/kişi sayısı, metinde geçen mekanik haritada var mı) ve `--hepsi` ile kişi sözlerine de göz at.
Çalışırken hızlı tur: `npm run test:hizli` (~25 sn) ve yeni şehirlerin boss botları `SEHIR=<id>,<id> npx vitest run tests/bossbots` (~10 sn).
En son `npx tsx scripts/city-check.ts <id>`, `npx tsc --noEmit --noUnusedLocals --noUnusedParameters`, `npm test` (tam, ~3 dk), `npm run build`.
Kural listeleri (Sinir Bozucu fizikleri, Dash'siz) için `yeni-parca` 3. adımındaki tablo yeni şehirde de geçerli.

Yeni mekanik bir doğrulama botunu takarsa (bugün `verify-enemies` yükselen havada takıldı), haritayı değil botu düzelt:
bot da çözücüyle aynı durumlarda karar vermeli.

## 4. Görsel

- Dev sunucusu: önce eski sunucuyu kapat (`pkill -f "next dev"`; gerekirse `ps aux | grep next-server` ile bulunan süreç),
  sonra `npx next dev -p 3100`. Günlükte `EADDRINUSE` varsa sayfa **eski kodu** gösterir: şehir görseli Aydın gibi başka bir şehirden çıkar.
- `node scripts/preview.cjs <id> start|arrival|boss|x,y out.png` çıktısını Read ile aç. Saate bağlı mekaniği iki ayrı anda çek (`--bekle=900`, `--bekle=3300`).
- **Boyalı görünüm** (`.claude/rules/cizim.md` "Atmosfer"): gök çok soluk ya da her şey gri kaldıysa `sky` paletini doygunlaştır (ufuk beyaza
  değil ılık renge insin); arka plan katmanını düz tek renk bloklarla değil, açık-koyu iki üç tonla çiz.
- `node scripts/art/banners.cjs <id>` (şehir kartı ve kartpostal görseli). Çıkan `public/sehirler/<id>.webp`'yi aç, gerçekten o şehir mi bak.
  Betik `assets/cities/<id>.png` kartpostalını da yazar: depoda izlenir, commit'e girer. Kartı harita, zemin ve boss bittikten **sonra**
  yeniden üret: çizer ajan TASLAK haritayla çektiyse kartta boş yol görünür.
- `node scripts/art/icons.cjs --og` (paylaşım görselindeki sayılar). Yanında değişen ikon PNG'leri gereksizse `git checkout` ile geri al.
- "Yolda Neler Değişti" notu: `mapVersion` bir eksik bir kayıtla, `?debug` olmadan aç. Yeni şehirler ve "Bu Sürümde" satırları görünmeli.

## 5. Yayın

`yayinla` yeteneğini izle: tek ve anlamlı commit (`feat(sehir): …`, gövde madde madde). Ara kayıtlar çalışma dalında kalır,
`main`'e squash edilerek tek commit gider. Push, Vercel READY ve canlı sayfa denetimi.

## Öğrenilenler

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
- **Ajanlar paylaşılan dosyada `Edit` kullanır.** Ara kayıtlar ajanların yarım dosyalarını da alabilir: kaydı ajanlar bitince al.
- Termal, donan su, gelgit gibi saate bağlı mekanik çözücüyü yavaşlatır. Bölgeleri dar tut: Elazığ'ın ilk meydan yolunda havuz geniş ve derindi, çözücü 5 dk sürdü ve zayıf oyuncu takıldı.
- Pul ve nazarın yeri çözücüyü çok etkiler: bir karo kaydırmak 220 sn'yi 1,6 sn'ye indirdi.
- Zor ve Çok Zor şehirde verify-levels birkaç dakika sürebilir; betik onu CI'da 75 dk listesine yazar, Orta şehir uzun sürerse elle ekle.
- **Üç şehir tek sürümde (3 Aralık 2026):** ilk şehir `--surum` vermeden (yeni sürüm), sonrakiler `--sonra <önceki> --surum ayni --zorla`.
  Altı ajan: şehir başına `level-designer`, üç şehre birlikte bir arka plan çizeri (art.ts + render.ts tezgâh/simge + kart), bir boss ve hatıra
  çizeri (bossDraw.ts + enemyDraw.ts), istenirse bir zemin çizeri (terrainDraw.ts). Her çizer ayrı dosyada olduğu için çakışmadı.
  Ana oturum bu sırada boss.ts, bossLines, music SCALES, flagMoments, stories yazar; tabela/kişi/giriş metnini her harita bitince
  `levels.ts` + `content.en.ts`'e haritanın raporuna göre yazar (ajandan kişi sırasını, hatıra/pul/nazar yerini raporlamasını iste).
- Taslak harita `hints` sayısıyla uyuşmasa da derlenir (`addFinale` boşlukla doldurur). Sayıların birebir tuttuğunu `city-check` ve `check-text` söyler.
- **Tekirdağ, Gümüşhane, Tunceli (3 Aralık 2026, ikinci tur):** yedi paralel ajan (3 tasarımcı, arka plan, boss+hatıra, zemin, içerik sistemi)
  4 çekirdekte ~50 dk'da bitti. Dersler:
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
  - **Next 16 aynı klasörde ikinci `next dev`'i reddeder:** çizer ajanlara ayrı port vermek yetmez; önizlemeyi sırayla yaptır ya da
    çalışan sunucunun portunu paylaştır. `banners.cjs` kartlarını en sonda, tek sunucuyla, harita + zemin + boss bittikten sonra üret.
  - Yeni şehir metinleri (takma ad, giriş, bilgi, not, laflar, bayrak sözleri, hikâye) haritadan bağımsızdır: ajanlar çalışırken yaz;
    tabela ve kişi sözünü harita raporu gelince `scratchpad/main/settext.py` gibi küçük bir betikle levels.ts + content.en.ts + features.ts'e bas.
- **Burdur, Aksaray, Hakkari (4 Aralık 2026, üçüncü tur):** sekiz paralel ajan (3 tasarımcı, arka plan, boss+hatıra, genel görsel kalite,
  içerik sistemi, parkur) 4 çekirdekte ~45 dk. Dersler:
  - **Ara kayıt push'lanmaz.** Vercel çalışma dalını da derliyor; ajanlar çalışırken atılan `wip` push'ları dağıtım listesinde ERROR verdi,
    kullanıcı kalıcı kural koydu (`CLAUDE.md` altın kural 1). Ara kayıt yalnız yerelde; stop hook push istese de iş bitene dek push yok.
  - **`verify-all.sh` ortak günlük klasörünü siler** (`rm -f $OUT/*.log`): ajan görev tanımına `OUT=<kendi scratchpad klasörü>` yaz.
  - **Ad havuzu:** oyunda 60 şehir ve yüzlerce kişi var, yaygın adların çoğu kullanılmış. Adları bir döngüyle say
    (`for n in …; do grep -rlw "$n" game lib components | wc -l; done`) ve sıfır çıkanları seç.
  - Boss mermisi şehre göre çizilmez (`render.ts` boss mermisi dalı): fırlatılan nesne şehre özgüyse orada renk/biçim dalı ekle.
  - Donan suya bitişik gizli cep yapma (çözücü `frostHold`'u görmez; `bolumler.md`).
- **Yirmi şehir tek sürümde, 81 il tamam (5 Aralık 2026, dördüncü tur):** Sakarya'dan Şırnak'a 20 şehir beş öbekte; ana oturum orkestra,
  aynı anda en çok ~10 şehir ajanı + arka plan çizeri + boss/hatıra çizeri. 4 çekirdekte yük 20-28: doğrulamalar ~6 kat yavaşladı. Dersler:
  - **Ortak brief + öbek şartnamesi.** Her ajana aynı üç dosya (ortak kurallar, şehir görevi, öbek şartnamesi: gerçek yerler, boss fikri,
    hatıra, kişi adları + yedek ad); hatıra ve boss adını önceden kesinleştir ki çizer şehir ajanını beklemesin.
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
  - Yükte doğrulamaya uzun süre ver (`timeout` ≥ 3600 sn); 900 sn verify-items/enemies'i yarıda kesti. Kart görselleri (`banners.cjs`) en sonda, tek seferde.
- **Arka plan katmanı yüksek çözünürlükte kurulur (5 Aralık 2026, görsel revizyon).** `buildLayers(city, k)` oyunda 2 katta çalışır:
  `rect` 1/k piksele oturur, `disc` gerçek yay olur. Yeni şehrin katmanında yamaç ve eğimi kesirli hesapla (`hills` gibi), daireyi
  `disc` ile çiz; tam sayılı döngüyle piksel piksel dizilen basamak (çatı, dokulu yamaç) oyunda basamaklı kalır. Sokak süsü ve
  tezgâh yine `rect`/`disc` ile yazılır, keskinleşme `prop()` ile kendiliğinden gelir (kural: `.claude/rules/cizim.md` "Keskin arka plan").
