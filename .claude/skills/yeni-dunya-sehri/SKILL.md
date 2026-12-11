---
name: yeni-dunya-sehri
description: Sek-Sek'e yurt dışı defterine (Avrupa Defteri; ileride Amerika, Asya) şehir ya da yepyeni bir defter ekle. "Avrupa'ya şehir ekle", "Paris'i yap", "Amerika defteri", "Asya modülü", "yurt dışı şehri" dendiğinde kullan. Türkiye ili için `yeni-sehir`.
argument-hint: "<şehir> [defter: avrupa] [zorluk] [yeni mekanik fikri]"
---

# Yurt Dışı Defterine Şehir

İstek: $ARGUMENTS

Avrupa Defteri 11 Aralık 2026'da Atina ve Roma ile açıldı (kullanıcı: "Avrupa modülü, altı şehir"; ileride Amerika ve Asya). Yurt dışı
şehri Türkiye şehriyle **aynı yoldan** yapılır (`yeni-sehir` yeteneğinin 0-5. adımları, `CLAUDE.md` "Bölüm ölçütleri"nin sekiz maddesi,
`city-check` OK); bu yetenek yalnız farkları ve defter düzenini anlatır. Önce `yeni-sehir`i oku.

## Defter düzeni (değiştirmeden önce bil)

- `game/levels.ts`: `LEVELS` yalnız Türkiye'dir (81 il, iki defter). Yurt dışı defteri ayrı dizidir: `EUROPE` (+ `EUROPE_PLAN`: defterin
  sırası, "Yakında" görünenler dahil, ad/ülke/kısaltma TR+EN). `ALL_LEVELS = [...LEVELS, ...EUROPE]` oyunun yükleme sırasıdır.
- `LevelDef.book` ('avrupa') ve `country`: Türkiye'ye özgü her şey (il sayıları, `unlocked` sırası, Ayna Yolu, Tam Tur, Boss Rush,
  günlük şehir, kural listeleri, Türkiye haritası, plaka testi, `MAP_VERSION`/`ORDERS`) `LEVELS` kullanır ve defteri görmez.
  Yükleme, bölüm sonu, şehir kartı, `cityVersion`, skor API'si (`LEVEL_IDS`), hile önleme (`byId`) ve doğrulama betikleri `ALL_LEVELS`.
- Açılma: `europeOpen(id, best)`: defterin ilki her zaman açık, sonraki bir öncekini bitirince. Türkiye ilerlemesine bağlı değil.
- Plaka: `plateOf(level)`: Türkiye'de il kodu; defterde AB şeridi ("EU") + ülke kısaltması (`.plate[data-code]`). `plate` alanına
  ülkenin telefon kodu yazılır (yalnız sıralama/rozet için).
- Ekran: `components/EuropeBook.tsx` (ana menü → "Avrupa Defteri" kutucuğu, `screen === 'europe'`): kendi teması (lacivert + altın,
  `.eu-*` globals.css), on iki yıldızlı halka (biten şehir kadar dolar), İstanbul'dan çıkan rotanın çizildiği gerçek Avrupa haritası
  (`components/euMap.ts`: Natural Earth 1:50m, Merkator 1000×760; `EU_PIN` şehir yerleri, `EU_COUNTRY` plandaki ülkeler; yeni plan şehrinde
  pinini ve ülkesini oraya ekle), kağıt uçak sıradaki şehre süzülür, haritanın altında seçili şehrin notu, sağda kartlar (`li[data-city]`). Bölüm sonunda "Sıradaki" defterin sıradaki şehri, sonda "▶ Avrupa Defteri" (`endLabel`).
- İngilizce ad: `content.en.ts`'te `name` (Athens, Rome); Türkiye illeri adını korur.

## 1. İskelet: tek komut

```bash
npx tsx scripts/new-city.ts paris --defter avrupa --ad Paris --ad-en Paris --plaka 33 --ulke Fransa --ulke-en France --kod FR --zorluk Orta --kuru
npx tsx scripts/new-city.ts paris --defter avrupa --ad Paris --ad-en Paris --plaka 33 --ulke Fransa --ulke-en France --kod FR --zorluk Orta
npx tsc --noEmit && npx tsx scripts/city-check.ts paris
```

`--defter` şehri `EUROPE`'a yazar, Türkiye'ye özgü kayıtları atlar (harita, plaka testi, sürüm, sürüm notu, sayılar, README), plan
listesinde yoksa `EUROPE_PLAN`'a ekler. Her tablo (art, boss, bossDraw, KEEPSAKES, LOOK, SCALES, finale, hikâye, flagMoments, features,
medals, customLevel, ci) TASLAK değerle gelir; `city-check` defterli şehirde Türkiye haritasını, plaka listesini ve README'yi aramaz.
Planın sırası `EUROPE_PLAN`'dır: yeni şehri plandaki sırasına göre ekle (sıradaki "Yakında" kartı açılır).

## 2. Şehri kendine has kıl (sormadan karar ver, raporda gerekçele)

- **Dört gerçek yer + meydan yolu yeri.** Şehrin herkesin tanıdığı yerleri: Atina'da Plaka, Agora, Likavitos, Panathinaiko, Akropolis;
  Roma'da Tiber, Trevi, Forum, Palatino, Kolezyum yeraltı. Bilgi (facts) doğrulanmış olsun; emin değilsen yuvarla.
- **Hatıra yiyecek ya da el işi** (zeytin, gelato…), **boss şehrin simgesinden** (Atina sikkesinin baykuşu, Kolezyum aslanı) ve
  hareketi fikrine göre (`yeni-sehir` "Boss'un sekiz hareketi"). Boss adı kişi adı taşımaz (`metin.md`).
- **Kişiler yerel adlı** (Stavros, Eleni; Marco, Giulia): adları bütün depoda ara, hiçbiri tekrar etmez. Söz Türkçe yazılır, yerel
  selam bir iki kelime kalabilir ("Kaliméra", "Ciao"). Esnaf (1. kişi) şehrin ustasıdır, yanında tezgâh `s`.
- **Görünüm:** gök, mimari, ağaç ve renk o ülkenin (beyaz badana ve Ege mavisi, okra ve kiremit, Roma çamı); dost hayvan ile düşman
  aynı tür değil, boss türüyle düşman çakışmaz. Zemin malzemesi şehrin taşı (mermer, travertin, tuğla, bazalt…).
- **Müzik:** `music.ts` SCALES şehrin kipine yakın dizi (Atina dor, Roma majör); yalnız efektler.

## 3. Yeni mekanik fikirleri (defter başına bir iki tane; önce `yeni-mekanik`)

Yurt dışı defterleri yeni mekaniklerle büyür; şehir haritası mekanik bitmeden çizilmez. Kullanıcının isteği: "yeni mekanikler, yeni
detaylar çok güzel olsun". Aday fikirler (her biri sim + çözücü + çizim + ses + düzenleyici + test + kural ister):

| Defter / şehir | Fikir | Kısa kural taslağı |
|---|---|---|
| Amsterdam | **Yapıldı:** açılır köprü `,` ve kanal teknesi `-` | `bolumler.md` lejantı; Amsterdam kullanır |
| Prag | **Yapıldı:** tramvay `/` (teknenin sokak görünümü) | Prag kullanır |
| Paris | Metro vagonu (yatay hızlı platform, tünelde) | sabit hatta gider gelir, durakta bekler; içine binilir |
| Prag | Astronomik saat dişlisi (dönen platform) | saat yönünde döner, tepe noktada kısa bekler |
| Viyana | Vals pisti (ritimle kayan zemin) | ritim bloklarının yatay akrabası; 3/4 tempoda yön değiştirir |
| Amerika (New York) | Yangın merdiveni (yalnız yukarı tek yönlü merdiven) | aşağı düşülmez, yukarı tırmanılır |
| Asya (Tokyo) | Rüzgâr çanı ve bambu yayı | bambu basınca eğilip fırlatır; yayın yönlü akrabası |

Bir fikri seçince `yeni-mekanik` yeteneğini izle, `bolumler.md`'ye kesin ölçüyü yaz, sonra şehrin tasarımcısına ver.

## 4. Paralel iş ve kanıt

`yeni-sehir` 2-3. adımlarıyla aynı: ana oturum boss kaydını (`boss.ts`) ve şehir geneli ayarı yazar; şehir başına bir `level-designer`
(yalnız `game/cities/<id>.ts` ve `game/finales/<id>.ts`), iki şehre bir `artist` (art, KEEPSAKES, PAINT, SHOT, LOOK, tezgâh/simge).
Doğrulama betikleri (`verify-*`, `audit-*`, `bossbot`, `solver-time`, `check-text`, `city-check`) `ALL_LEVELS` okur: id ile koş.
Makinede 2 çekirdek varsa ajanlara komutları tek tek koşmalarını söyle. Kart görseli en sonda: `node scripts/art/banners.cjs <id>`.

## 5. Yeni defter (Amerika, Asya…)

1. `game/levels.ts`: `EUROPE` kalıbında yeni dizi (`AMERICA`), `*_PLAN`, `for` döngüsü (enrich → addFinale → medalsFor) ve
   `ALL_LEVELS`'a ekle; `LevelDef.book` türüne yeni değeri (`'amerika'`) yaz; `europeOpen` gibi açılma işlevi.
2. `scripts/new-city.ts` `BOOKS` ve `BOOKS_LISTS` tablolarına defteri ekle (liste + plan adı).
3. `EuropeBook` bileşenini genelleştir (defter adı, plan, renk, plaka şeridi; AB şeridi yerine ülke/kıta rengi) ve ana menüye kutucuk.
4. `plateOf`, `city-check` (`l.book`), bölüm sonu `endLabel` ve şehir kartının Geri düğmesi defteri tanır; yeni defterde de bak.
5. Testler: `tests/story.test.ts` ve `tests/customLevel.test.ts` `ALL_LEVELS` okur; yeni defter otomatik girer.

## Öğrenilenler

- **Türkiye'ye özgü sayım `LEVELS`'tan.** Defter şehri `LEVELS`'a girerse "81 il", `unlocked`, Ayna Yolu ve günlük şehir bozulur;
  `new-city.ts`'yi `--defter`'siz koşma.
- **Oyunun yükleme sırası `ALL_LEVELS`.** `Game.tsx`'te dizinle şehir okuyan yer (`level`, `loadLevel`, müzik, hikâye konuşması)
  `ALL_LEVELS[idx]` okur; Türkiye listesi gösteren yer (`LEVELS.map`) defteri görmez, bu doğrudur.
