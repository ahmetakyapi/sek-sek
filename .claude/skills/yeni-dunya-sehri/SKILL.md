---
name: yeni-dunya-sehri
description: Sek-Sek'te Avrupa, Amerika ya da Asya defterine yurt dışı şehri ekle ya da yeni bir dünya defteri (Afrika, Okyanusya…) aç — defter düzeni, kıta haritası iğnesi, ülke bayrağı, plaka şeridi, günlük havuzu. "Paris'i ekle", "Asya'ya iki şehir", "yeni defter", "Avrupa'ya şehir" dendiğinde kullan. Türkiye ili için `yeni-sehir`; bu skill onun üstüne yalnız farkları anlatır.
argument-hint: "<şehir> [defter] [yeni mekanik fikri]"
---

# Yurt Dışı Defterine Şehir

İstek: $ARGUMENTS

Yurt dışı şehri [`yeni-sehir`](../yeni-sehir/SKILL.md) akışıyla yapılır; **önce onu oku**, bu yetenek yalnız farkları söyler. Sıradaki şehirler, mekanik
ve yolcu adayları: `docs/roadmap.md`. Defterlerin kodda nasıl durduğu (diziler, açılma, plaka, harita, menü): [`book-system.md`](book-system.md);
yalnız defterin kendisine ya da haritasına dokunuyorsan oku.

| Türkiye'den farkı | Nerede | Kapı |
|---|---|---|
| Şehir defterin dizisine ve planına girer | `new-city.ts --defter` (1. bölüm) | `npx vitest run tests/books.test.ts` |
| Harita iğnesi haritadan önce konur | `node scripts/art/continent-maps.mjs` (Avrupa: `components/euMap.ts`) | defter ekranı haritalı açılır |
| Yeni ülkenin bayrağı ve plaka şeridi | `COUNTRY_FLAG`, `--kod` | `npx tsx scripts/city-check.ts <id>` OK |
| Ad her dilde İngilizce, ülke adı Türkçe | `name` = `nameEn` | `tests/books.test.ts` |

## 1. İskelet: tek komut

```bash
npx tsx scripts/new-city.ts paris --defter avrupa --ad Paris --ad-en Paris --plaka 33 --ulke Fransa --ulke-en France --kod FR --kuru
npx tsx scripts/new-city.ts paris --defter avrupa --ad Paris --ad-en Paris --plaka 33 --ulke Fransa --ulke-en France --kod FR
npx tsx scripts/new-city.ts lima --defter amerika --ad Lima --plaka 51 --ulke Peru --kod PE --konum -77.04,-12.05 --yon down   # Amerika/Asya: harita iğnesi de yazılır
npx tsx scripts/new-city.ts --toplu dalga.json        # birden çok şehir (her satır yukarıdaki bayraklar: id, defter, ad, ad-en, plaka, ulke, ulke-en, kod, konum, yon)
npx tsc --noEmit && npx tsx scripts/city-quick.ts paris        # saniyeler: ölçüt, metin, meydan yolu, baş payı, erişim, tasarım, benzerlik
```

Dalga dosyası örneği (`scripts/city-batch.ts`): `[{ "id": "lyon", "defter": "avrupa", "ad": "Lyon", "ad-en": "Lyon", "plaka": 33,
"ulke": "Fransa", "ulke-en": "France", "kod": "FR", "konum": "4.83,45.76" }]`. Birden çok şehir birlikte: `yeni-sehir` "Paralel iş"
(ajan başına `JOBS=2`, şehir başına bir tasarımcı, 3-4 şehre bir çizer, rapordan önceki denetim) ve "Sık tuzaklar" tablosu.

Betik (18 Aralık 2026) yurt dışı şehrinin eski elle kayıtlarını da yazar: `scripts/art/banners.cjs` ve `scripts/preview.cjs` BOOKS listeleri,
`lib/poolOrder.ts` satırı (şehrin seçim havuzlarına girdiği pazartesi), Amerika/Asya için `scripts/art/continent-maps.mjs` iğnesi (`--konum boylam,enlem --yon`; sonra
`node scripts/art/continent-maps.mjs`) ve sonunda eksik kalanları (Avrupa iğnesi, ülke bayrağı `COUNTRY_FLAG`, kutu dışı şehir için ek) listeler.
`--defter` şehri `EUROPE`'a yazar, Türkiye'ye özgü kayıtları atlar (harita, plaka testi, sürüm, sürüm notu, sayılar, README), plan
listesinde yoksa `EUROPE_PLAN`'a ekler. Her tablo (art, boss, bossDraw, KEEPSAKES, LOOK, SCALES, finale, hikâye, flagMoments, features,
medals, customLevel, ci) TASLAK değerle gelir; `city-check` defterli şehirde Türkiye haritasını, plaka listesini ve README'yi aramaz.
Planın sırası `EUROPE_PLAN`'dır: yeni şehri plandaki sırasına göre ekle (sıradaki "Yakında" kartı açılır).

## 2. Şehri kendine has kıl (sormadan karar ver, raporda gerekçele)

- **En az altı gerçek yer + meydan yolu yeri** (ana yol en az 6 parça, CLAUDE.md 12. madde; ilk defter şehirleri daha kısaydı). Şehrin
  herkesin tanıdığı yerleri: Atina'da Plaka, Agora, Likavitos, Panathinaiko, Akropolis; Roma'da Tiber, Trevi, Forum, Palatino, Kolezyum yeraltı. Bilgi (facts) doğrulanmış olsun; emin değilsen yuvarla.
- **Kendi mekaniği (zorunlu, kullanıcı söylemese de; CLAUDE.md 13. madde):** her şehir oyunda hiç olmayan bir mekanik getirir ve Çok Zor'dur; önce `yeni-mekanik`.
- **Hatıra yiyecek ya da el işi** (zeytin, gelato…), **boss şehrin simgesinden** (Atina sikkesinin baykuşu, Kolezyum aslanı) ve
  hareketi fikrine göre (`.claude/rules/boss.md`). Boss adı kişi adı taşımaz (`copy.md`).
- **Kişiler yerel adlı** (Stavros, Eleni; Marco, Giulia): adları bütün depoda ara, hiçbiri tekrar etmez. Söz Türkçe yazılır, yerel
  selam bir iki kelime kalabilir ("Kaliméra", "Ciao"). Esnaf (1. kişi) şehrin ustasıdır, yanında tezgâh `s`.
- **Ad yazımı ve tekdüzelik (29 Aralık 2026, kullanıcı: "hep İngilizce yazsın şehir isimleri"):** plandaki `name` ve `nameEn` aynı İngilizce
  yazımdır (Copenhagen, Kathmandu); Türkçe metinde de öyle geçer, ek okunuşa uyar (Venice’te, Rome’da, Naples’de). Ülke adı Türkçe kalır;
  antik devlet ve ürün adı değişmez (Roma dönemi, Panama şapkası). `tests/books.test.ts` denetler. Parçalar birbirine benzemez; mekanikler birlikte çalışır
  (`levels.md` 18 Aralık maddeleri).
- **Görünüm:** gök, mimari, ağaç ve renk o ülkenin (beyaz badana ve Ege mavisi, okra ve kiremit, Roma çamı); dost hayvan ile düşman
  aynı tür değil, boss türüyle düşman çakışmaz. Zemin malzemesi şehrin taşı (mermer, travertin, tuğla, bazalt…).
- **Müzik:** `music.ts` SCALES şehrin kipine yakın dizi (Atina dor, Roma majör); yalnız efektler.

## 3. Paralel iş ve kanıt

[Yeni şehir](../yeni-sehir/SKILL.md) rehberinin akış tablosunu, 3. ve 4. bölümünü izle. Ana oturum ortak şehir ve boss kayıtlarını birleştirir.
Harita, final, çizim ve metin görevlerinin dosyalarını ayır. `ALL_LEVELS` kullanan doğrulama betiklerine dünya şehrinin kimliğini açıkça ver.
Kartları harita ve çizim bittikten sonra üret. Yurt dışı Öfke veya Yetenek Parkuru da ekleniyorsa [parkur rehberini](../yeni-parkur/SKILL.md) izle.

## 4. Yeni defter (Amerika, Asya…)

Amerika ve Asya hazır (11 Aralık 2026): dizi, plan, `WORLD_BOOKS` kaydı, şerit rengi, `new-city.ts --defter amerika|asya`. İlk şehir
yazılınca defter kartı ana menüde kendiliğinden belirir. Yepyeni bir defter (Afrika, Okyanusya…) için:

1. `game/types.ts` `BookId`'ye değer; `game/levels.ts`'te `AMERICA` kalıbında dizi + `*_PLAN`, `for` döngüsüne ekle, `WORLD_BOOKS`'a kayıt.
2. `scripts/new-city.ts` `BOOKS` tablosuna dizi ve plan adı.
3. `app/globals.css` `.plate[data-book="…"]::before` şerit rengi; `lib/ui.en.ts` defterin adı, `region`, `blurb`.
4. Haritası: `components/bookMaps.ts` `BOOK_MAPS`'e kayıt (harita verisi `scripts/art/continent-maps.mjs` kalıbında; `slack` açık denizin yanı, `corner` yakınlaştırma düğmelerinin şehirsiz köşesi), `BOOK_CLASS` ve `globals.css` `.eu-book.bk-<id>` teması, `BookMap.tsx` `LOOK` (halka + araç). Haritası yoksa ekran kart listesiyle açılır.
5. Testler: `tests/books.test.ts` bütün defterleri dolaşır; `story` ve `customLevel` testleri `ALL_LEVELS` okur.

## Öğrenilenler

Tamamı [`lessons.md`](lessons.md): takıldığında önce orada ara. En sık gerekenler: iğne haritadan önce (`continent-maps.mjs`), yeni ülkenin bayrağı
`COUNTRY_FLAG`'e, `new-city.ts` hep `--defter` ile, aynaya ya da çarka basmadan düşülen her odada geri çıkış bacası.

## Bitti

`yeni-sehir` "Bitti" listesinin tamamı, ek olarak yurt dışına özgü şunlar çıktıyla gösterilir (her biri bir kez canlıda
kırıldığı ya da sessizce yanlış göründüğü için listede):

- `npx vitest run tests/books.test.ts tests/worldModes.test.ts` geçti (ad yazımı TR/EN, ülke bayrağı, havuz boyu).
- Kıta haritası iğnesi yazıldı ve `node scripts/art/continent-maps.mjs` koştu; defter ekranı önizlemede haritalı açıldı.
- Şehrin kimliği `lib/storage.ts` `WORLD_NEWS`'e yazıldı (yeni dalgada liste yenilenir); sürüm notu `lib/releaseNotes.ts` `RELEASE_NOTES`'ta listedeki bir şehre
  bağlı. Listede olmayan defter şehrinin notu oyuncuya hiç görünmez (22 Aralık 2026'ya dek böyleydi).
- Her yeni mekaniğin notuna film çekilir: `scripts/film.ts` `SCENES` (kural `.claude/rules/interface.md` "Sürüm notu"); filmi eksik not `tests/pageMeta.test.ts`te düşer.
- `scripts/preview.cjs` ve `scripts/art/banners.cjs` BOOKS listelerinde şehir var; şehir kartı açılıp bakıldı.
- Şehir `LEVELS`'a değil kendi defterinin dizisine girdi (`new-city.ts` `--defter` ile koştu).
