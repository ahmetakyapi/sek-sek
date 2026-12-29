# Defter düzeni (değiştirmeden önce bil)

- `game/levels.ts`: `LEVELS` yalnız Türkiye'dir (81 il, iki defter). Her yurt dışı defteri ayrı dizidir: `EUROPE`, `AMERICA`, `ASIA`
  (+ `*_PLAN: BookPlace[]`: defterin sırası, "Yakında" görünenler dahil, ad/ülke/kısaltma TR+EN). `WORLD_BOOKS` her defteri bir
  kayıtla tutar (ad, `region`, alt yazı, plaka şeridi, renk, dizi, plan); `bookById`, `bookPlace(id)` (defter + sıra),
  `nextInBook(id)`. `ALL_LEVELS = [...LEVELS, ...defterler]` oyunun yükleme sırasıdır.
- `LevelDef.book` (`BookId`: 'avrupa' | 'amerika' | 'asya', `game/types.ts`) ve `country`: Türkiye'ye özgü her şey (il sayıları, `unlocked` sırası, Tam Tur, Boss Rush,
  günlük şehir, kural listeleri, Türkiye haritası, plaka testi, `MAP_VERSION`/`ORDERS`) `LEVELS` kullanır ve defteri görmez.
  Yükleme, bölüm sonu, şehir kartı, `cityVersion`, skor API'si (`LEVEL_IDS`), hile önleme (`byId`) ve doğrulama betikleri `ALL_LEVELS`.
- Açılma: `bookOpen(id, best)`: defterin ilki her zaman açık, sonraki bir öncekini bitirince. Türkiye ilerlemesine bağlı değil.
- Plaka: `plateOf(level)`: Türkiye'de il kodu; defterde defterin şeridi (EU, AM, AS) + ülke kısaltması (`.plate[data-code][data-book]`,
  şerit renkleri globals.css). `plate` alanına
  ülkenin telefon kodu yazılır (yalnız sıralama/rozet için).
- Ana menü: üstte Türkiye kartı ve şehri olan her defterin kartı (`TitleMenu` `BookCard`), altında Modlar ve Skorlar; şehri olmayan
  defter menüde görünmez. Kart `openBook(id)` → `screen === 'book'` (`bookId`).
- Ekran: üç defter de `components/BookMap.tsx` (`BookMapScreen`): defterin teması (`.eu-book` değişkenleri; Avrupa lacivert + altın,
  `.bk-amerika` deniz yeşili + pirinç, `.bk-asya` lake kırmızısı + altın, globals.css), biten şehir kadar dolan halka (Avrupa yıldız,
  Amerika pusula, Asya fener), İstanbul'dan çıkan rotanın çizildiği harita (`components/bookMaps.ts` `BOOK_MAPS`; Avrupa
  `components/euMap.ts`: Natural Earth 1:50m, Merkator 1000×760; Amerika `amMap.ts` (Miller) ve Asya `asMap.ts` (Merkator)
  `scripts/art/continent-maps.mjs` üretir: yeni plan şehrinde pinini (ve gerekirse ülkesini) oraya ekleyip komutu çalıştır; pini olmayan
  plan şehri varsa ekran haritasız açılır), kağıt uçak sıradaki şehre süzülür, haritanın altında seçili şehrin notu, sağda kartlar (`li[data-city]`). Bölüm sonunda "Sıradaki" defterin sıradaki şehri (`nextInBook`; başka deftere geçmez), sonda "▶ <defter adı>" (`endLabel`).
- İngilizce ad: `content.en.ts`'te `name` (Athens, Rome); Türkiye illeri adını korur.
