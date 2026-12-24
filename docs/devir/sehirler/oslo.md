# Oslo: kurucunun teslim raporu (24 Aralık 2026)

## Oslo: harita, meydan yolu, metin ve madalya bitti; ENEMIES sonuç vermedi

**Geçenler:** LEVELS, RESPAWN, BOSS, REACH, ITEMS, meydan yolu ve tip denetimi.
**Kalanlar:** ENEMIES süre sınırına takıldı (geçti ya da düştü diyemem). `city-check` yalnız iki kart görseli eksik diye FAIL.
Harita, son geçen koşulardan beri değişmedi. Son söz `verifier`ın.

### Parçalar
| # | Yer | Fikir ve bağlanan mekanikler | Önce düşün anı |
|---|---|---|---|
| 1 | Oslo Fiyordu | Ray önce karın üstünde güvenli öğretilir. Sonra baca ile çıkılan kayadan suyun üstüne uçulur. | Rayın ucunu bekle, erken bırakma. |
| 2 | Akershus | Ray + nöbet taşı + çatlak ada. Yerden zıplamak taşı çevirir, raydan zıplamak çevirmez. | "Zıpla, zıplama, zıpla" bayrağın yanında sayılır. |
| 3 | Opera | Ray + sırayla kapanan iki ritim perdesi + oklu baca. | Ray durmaz; doğru an binmeden önce seçilir (3,2 sn'de ~0,8 sn). |
| 4 | Akerselva | Birinci rayın hızı şelalenin üstünden ikinci raya taşınır. | Kayada duran hızını yitirir. |
| 5 | Vigeland | Ray + saat dişlisi (Yaşam Çarkı), sonra ray + Monolit bacası. | Rayın ucuna, tepsi oradayken var. |
| 6 | Frognerseteren | Aynı raydan önce kısa düşüp makasa bas, sonra uzun atla. Pul rayın altında. | Sıra: önce kısa, sonra uzun. |
| Meydan | Holmenkollen | Ray + iki küçülme kapısı + yalnız küçüğü taşıyan köprü. İki çözüm: kapıların arasında zıpla ya da ilk kapının üstünden atla. | Kapıları rayın başında say. |

Meydanda yanlış iniş çoğunlukla köprünün altına düşürür; oradaki ışınlanma kapısı kuleye döndürür. Çok kısa düşen suya düşer. Nazar boncuğu o kapının ardındadır. Çan bulmacası çözücüde ~2500-2900 açılım sürdüğü için bırakıldı.

### Son çıktılar
`verify-all.sh` tek parça olarak bitmedi: 50 dakikalık sınırımda, adım sonucu yazmadan kesildi (makine yükü 30-50). Çözücü adımlarını tek tek koştum:
```
LEVELS   OK Oslo 452x24 çıkış:evet hatıra:3/3 bayrak:8/8 pul:evet nazar:evet anahtar:evet durum:1415 591966ms
RESPAWN  OK Oslo doğuş noktası 9/9 · denenen durum 9 · 255625 ms
ITEMS    OK Oslo hepsi alınır, hepsinden çıkılır · 1239717 ms
BOSS     OK Oslo bot 25 sn, 0 düşüş · zayıf 31 sn, 0 düşüş · insan paylı 24 sn · insan paylı zayıf 26 sn
PRELUDE  OK Oslo meydan yolu · 70 karo · tam: geçer · zayıf: geçer · yürü+zıpla: takılır @21,17 · 188518 ms
ENEMIES  TIMEOUT: 1700 sn sınırı aşıldı (cikis 124)
tsc --noEmit --noUnusedLocals --noUnusedParameters: cikis 0
check-text: OK oslo · vitest story + checkText: 22 passed
city-check: FAIL (yalnız public/sehirler/oslo.webp ve assets/cities/oslo.png yok)
```
- **`sehir-hizli oslo`, son tam koşu:** metin, baş payı, erişim, tasarım ve benzerlik ✓. Ölçüt ✗ (iki görsel). Meydan 180 sn'de TIMEOUT oldu; sonra tek başına OK verdi (PRELUDE satırı). Komut temiz biçimde yeniden koşulmadı.
- **`check.sh` koşulmadı:** içindeki `test:degisen` bütün dalganın testlerini koşturuyor. Tip adımını ve Oslo'nun `city-check`ini ayrı koştum.

**Madalya:** `SOLVER_TIME` 85,7 (yol 66,5 + meydan 19,2), `BOSS_TIME` 24. Kayıttaki `medals` öbür yeni şehirlerdeki gibi [200, 270, 360] kaldı.

### Mekanik gerekli mi
| Silinen | Sonuç |
|---|---|
| 1. parça, ray | TAKILIR (628 açılım) |
| 2. parça, ray | TAKILIR (471); ilk hâli raysız geçiliyordu, düzeltildi |
| 4. parça, ray | TAKILIR (253) |
| 5. parça, dişli | TAKILIR (488); ilk hâli dişlisiz geçiliyordu, düzeltildi |
| 6. parça, ray | TAKILIR (1020) |
| Meydan, ray | TAKILIR (664) |
| 3. parça ray, 5. parça ray, 6. parça plaka, meydan küçülme kapıları | Belirsiz, 170 sn'de doldu |

2. parçada bütün taşlar aynı takıma çevrilince de yol bulunuyor: "zıpla, zıplama, zıpla" tek dizi değil.

### Açık işler (başka oturum)
1. **ENEMIES** boş makinede: `node scripts/kos.mjs --sure=3600 scripts/verify-enemies.ts oslo`
2. **Kart görselleri:** `node scripts/art/banners.cjs oslo`
3. **6. parça pahalı:** pul dahil 678 açılım, yük altında 97 sn (hedef 60 sn).
4. **Köprünün görünüşü:** `Ó` yeşil dal olarak çiziliyor; metin buna göre "çam dalından ince köprü" diyor. Çizer kar kabuğu yaparsa metin de değişmeli.
5. **Oynanış:** gerçek oyuncuyla ve telefonda denenmedi. Önizlemede dört ana yol karesine ve meydanın rayına baktım, çizim yerinde.

### Motor ve araç bulguları
- **Kusur:** Rayda (kodda aynı yolu kullanan top, baloncuk ve kancada da) giden yolcuya evren kapısı `0` işlemiyor. `movePlayer`, `moveHarika` true dönünce `tryRealm`a varmadan çıkıyor. En küçük örnek: düz `ž` rayın bir üst satırına `0`; kayarak geçince evren dönmez, zıplayınca döner. Küçülme kapısı `ò` rayda çalışıyor.
- `audit-reach` rayı dayanak saymıyor.
- `solve({budget})` toplam sınır değil: hedefli turlar ayrıca hedef başına 6000 açılım harcıyor.

### Hatırlamaya değer (hepsi bu görevin denemelerinden)
- Raydan sekip dash ile yeniden binen 200-285 px/sn kazanır. "Hız" bulmacasında boşluğu buna göre aç.
- Nöbet taşı sütununu rayın altına uzatma, basamak olur.
- Aynı parçada tramvay + ray çözücüyü patlatır (500 sn üstü).
- Rayın altındaki ışınlanma kapısını kule tepesine bağlamak kısa bir yeniden deneme döngüsü verir.

### Değişen dosyalar
- Benim: `/home/user/sek-sek/game/cities/oslo.ts`, `/home/user/sek-sek/game/finales/oslo.ts`, `/home/user/sek-sek/game/stories/oslo.ts`
- Yalnız Oslo satırları: `/home/user/sek-sek/game/levels.ts` (`parts` eklendi), `/home/user/sek-sek/game/content.en.ts`, `/home/user/sek-sek/game/flagMoments.ts`, `/home/user/sek-sek/game/features.ts`, `/home/user/sek-sek/game/medals.ts`
- `/home/user/sek-sek/game/stories/keys.ts`: `npx tsx scripts/story-keys.ts` ile bütünüyle yeniden üretildi. Öbür şehirlerin hikâyesi değişince yeniden koşulmalı.
- `terrainDraw.ts`e dokunmadım: Oslo'nun altı `PART_LOOKS` satırı zaten yazılmıştı ve parça sırasına uyuyor.
- Harita üreteci: `/tmp/claude-0/s/033278021990/scratchpad/oslo/gen.py` (`--yaz` iki harita dosyasını yazar).

Commit atılmadı.
