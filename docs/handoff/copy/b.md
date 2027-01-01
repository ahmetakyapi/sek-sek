# b kümesi: yapısal sorunlar (24 şehir)

Metinle çözülmeyen, harita, çizim ya da kayıt işi isteyenler. Önem sırasıyla. Metin düzeltmeleri `b.onay.json` içindedir.

## 1. Harita: tabela ile bölüm çelişiyor

- **Krakov, 5. parça (kritik).** Tabela ve Marek “tepedeki plaka son perdeyi açar” diyor; plaka perdeyi kapatıyor. Son perde de ilki gibi `[`, ilk parçanın plakası ikisini birden açtığı için oyuncu geldiğinde açık duruyor. Çözüm `game/cities/krakov.ts` 5. parçada `[` yerine `]`; sonra çözücü, altın süre ve yeniden doğuş denetimi. Metne dokunulmadı, harita düzelince doğru olur.
- Aynı kusur aranırken “her plakaya bir kez basılınca perde kapalı kalıyor” diye çıkan, oynanarak bakılmamış şehirler: Bakü, Dubrovnik, Katmandu, Montréal, Pisa; final yollarında Hatay, İsfahan, Karabük, Karaman, Manisa, Samsun, Uşak. Çoğunda birden çok ya da isteğe bağlı plaka var; hata oldukları kanıtlanmadı, yalnız bakılacak liste.

## 2. Çizim: ekrandaki araç şehrin aracı değil

`game/enemyDraw.ts` (9004-9018, 9172-9186, 9757): kendi görünümü olmayan şehirler Prag tramvayına ya da Amsterdam kanal teknesine düşüyor.

| Şehir | Metindeki araç | Çizilmesi gereken |
|---|---|---|
| Hanoi | Tren Sokağı’nın treni | telsiz, mavi-kırmızı şeritli yolcu vagonu, dizel lokomotif burnu |
| Dubai | abra | alçak ahşap gövde, yanları açık çatı, ortada uzun sıra |
| Quebec | buz kanosu | uzun, alçak, kızak tabanlı kano, kürekler |
| Valparaíso | troleybüs | raysız, lastik tekerlekli, çift çubuklu yeşil-krem Pullman |
| Krakov | maden vagonu | alçak ahşap vagon, tuz blokları, önünde fener |
| Cartagena | elektrikli araç (metin güncellendi; fayton çizilirse söz de döner) | açık, tenteli, atsız fayton |

Çizim gelene dek metindeki araç adları doğru kalmalı; metni tramvaya uydurmayın.

- **Hanoi boss’u.** Göldeki kutsal kaplumbağanın üstüne basmak yerine tiyatronun kaplumbağa kuklası oldu. Çizime kukla izi gerek: cilalı ahşap ek yerleri, yaldız, altta sudan çıkan çubuk.
- **La Paz teleferiği.** Kırmızı hattan aktarılan hat gerçekte turuncu (Estación Central). Çizim (`PAZ_CABLE`) sarı olduğu için metin de sarı bırakıldı; ikisi ve `features.ts:144` birlikte turuncuya geçmeli.
- **Toronto, Niagara sahnesi.** Yağmurluklar mavi (`game/streetScenes.ts`, `#4a8ed0`, `#6aa8e0`); Kanada tarafında kırmızı. Metin “eskiden mavi, şimdi kırmızı” oldu.
- **Kito boss’u.** Adı “Taş Gargoyl İguanası” oldu; çizimde sırt dikenleri ve gerdan iguana gibi okunmalı.

## 3. Kayıt anahtarı olan adlar

Hikâyesi olan kişinin Türkçe adı kayıt anahtarıdır (`game/stories/keys.ts`). Eski adı yenisine eşleyen bir tablo bugün yok; eşleme yazılmadan değiştirilirse oyuncunun yıldızları kaybolur. Bu yüzden onay dosyasına alınmadı.

| Şehir | Bugün | Öneri | Neden |
|---|---|---|---|
| İsfahan | Gazcı Behruz | Şekerci Behruz | Türkçede gazcı tüp gaz satan kişidir |
| Hanoi | Çay Teyze Hạnh | Çaycı Hạnh Teyze | “Tea Auntie” çevirisi |
| Şanghay | Mantıcı Usta Wei | Mantıcı Wei Usta | oyundaki sıra “ad + Usta” |
| Şanghay | Teyze Meiling | Meiling Teyze | oyundaki sıra “ad + Teyze” |
| Valparaíso | Muralista Marisol Teyze | Duvar Ressamı Marisol Teyze | açıklanmamış İspanyolca |
| Cartagena | Cocadero Efraín | Cocadacı Efraín | öbür satıcılar Türkçe ekle kurulu |
| Vancouver | Rıhtım Teyzesi Odette | Rıhtım Teyzesi Hazel | Paris’te Sahaf Odette var; hikâyedeki “Ben Odette”, “I’m Odette”, “Odette’in Sayfası” ve İngilizce ad da değişir |

Değişecek dosyalar: `game/levels.ts`, `game/stories/<şehir>.ts`, `game/stories/keys.ts`, Vancouver için `game/content.en.ts`. Hepsi tek göçle yapılmalı.

## 4. Kimlik

- **Valparaíso hatırası** Buenos Aires’inkiyle aynı (alfajor). Şehrin kendi yemeği chorrillana. Hatıra, simge, Nicanor ve bilgi sayfası birlikte geçmeli. O zamana dek alfajor, Şili usulüne göre düzeltildi (`b.onay.json`).
- **Dokuma mahallesi, Varanasi.** Banaras ipeğini dokuyanların çoğu Müslüman Ansari topluluğundan; metin bunu hiç söylemiyor. Yalnız ustanın adını değiştirmek anlamsız kalır; bir bilgi cümlesi eklenmesi düşünülebilir.

## 5. Uzunluk

- **Oaxaca’nın altı ana yol tabelası** ortalama 3,7 cümle, 224 harf (oyun ortalaması 2,3 cümle, 133 harf); kural en çok iki cümle. En uzunu Alebrije Atölyesi (270 harf). “Işık alıcıya varır, kapı açılır” her tabelada yineleniyor.
- **Boss girişleri.** Taipei ve Varanasi kısaltıldı. Vancouver, Salzburg, Şanghay ve Bergen hâlâ bir ekrandan uzun; saldırıları tek tek sayıyorlar, bir kısmı `tips.ts` ipuçlarını yineliyor.

## 6. Yazım kuralı isteyenler

- Avrupa, Amerika ve Asya şehirlerinin yaklaşık 60’ında Türkçe alt başlık Title Case değil. Bu kümede Bergen, Floransa, Montevideo, Oaxaca, Porto, Salzburg düzeltildi; kalanı tek elden, `checkText` denetimiyle birlikte yapılmalı. İngilizcede de iki biçim var (Taipei cümle düzeni, Varanasi Title Case).
- `lib/ui.en.ts:1876` `'Liman': 'Harbor'` Amerikan yazımı; oyunun kalanı “Harbour”. `looks.ts` içinde “Gray” da öyle. `game/` dışındaki dosya onay dosyasına giremedi.
- `check-text` “terazi” sözcüğünü terazi mekaniğine bağlıyor. Dubai’nin kuyumcu tartısı bu yüzden terazi yapılmadı: orada terazi karosu yok, hareketli platform var.
- Boss adlarında “Notre-Dame Gargoyle’ü” (Paris) ile “Taş Gargoyl …” (Kito) iki ayrı yazım; biri seçilmeli.

## Birlikte uygulanacaklar

`b.onay.json` içinde nedeni “Aynı düzeltmenin öbür geçtiği yer” diye başlayan kayıtlar (çoğu `game/features.ts`) ana kayıtla birlikte uygulanmalı; tek başına bırakılırsa şehir kartı ile bölüm ayrı şey söyler.
