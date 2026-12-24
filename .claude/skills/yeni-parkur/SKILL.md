---
name: yeni-parkur
description: Sek-Sek'e Usta, Efsane, Kâbus, Evren, Öfke ya da Yetenek Parkuru veya Kaçış Odası ekle — harita, kilit, madalya, hile önleme ve metin birlikte. "Yeni parkur", "zor bir parkur", "kaçış odası ekle", "öfke parkuru", "Yetenek Parkuru" dendiğinde kullan. Şehir haritasına bölüm eklemek `yeni-parca`, yeni şehir `yeni-sehir`.
argument-hint: "<usta|efsane|kabus|evren|ofke|guc|oda> <şehir> <fikir>"
---

# Yeni parkur

İş: $ARGUMENTS

## 1. Kademe ve dosya

| Kademe | Dosya | Kimlik | Ölçü | Açılış |
|---|---|---|---|---|
| Usta | `game/puzzles/zamanlama.ts` (zamanlama), `bulmaca.ts` (anahtar, sandık, düğme), `doga.ts` (ikinci defterin doğa mekanikleri) ya da yeni tema dosyası | `usta-<fikir>-<yer>` | 120-200 sütun, 2-4 bayrak, çözücü ~18-32 sn | görünüş şehri (`level`) bitince |
| Efsane | `game/puzzles/efsane.ts`, `tier: 'efsane'` | `efsane-<yer>-<fikir>` | 200-300 sütun, 3-5 bayrak, çözücü ~30-50 sn; her parçada iki üç mekanik birden | şehir + `LEGEND_UNLOCK` (3) Usta Parkuru (`courseOpen`) |
| Kâbus | `game/puzzles/kabus-*.ts`, `tier: 'kabus'` | `kabus-<yer>-<fikir>` | Efsane ölçüsü, ışınlanma / tüy / sandık + köprü / bant / kanat halkası zorunlu olabilir | şehir + `NIGHTMARE_UNLOCK` (3) Efsane |
| Evren | `game/puzzles/evren-*.ts`, `tier: 'evren'` | `evren-<yer>-<fikir>` | 150-240 sütun, 2-4 bayrak. Evren Kapısı (`0`) ile Gün/Gölge taşları (`(` `)`) ana fikir. | şehir + `LEGEND_UNLOCK` (3) Usta |
| Kaçış Odası | `game/rooms/oda-*.ts` (`ESCAPE_ROOMS`) | `oda-<yer>-<fikir>` | 60-100 sütun, tek kapalı bulmaca | görünüş şehri |
| Öfke | `game/rageCourses.ts` (`RAGE_COURSES`) | `ofke-<fikir>` | Uzun ve çok zor. Yurt dışına Prag, New York ve Pekin örnek olur. | görünüş şehri |
| Yetenek | `game/powerCourses.ts` (`POWER_COURSES`) | `guc-<yer>` | Tek güce odaklanan özel harita | baştan açık |

Yeni Usta veya Efsane tema dosyasını `game/puzzles/index.ts` içindeki `MASTER_COURSES` dizisine ekle.
Öfke ve Yetenek parkurlarının kendi dizilerini kullan. `game/challenges.ts` içindeki `ALL_CHALLENGES` kimlik ve skor aramalarını birleştirir.
Tarihli seçimlerin kaymaması için `CHALLENGES` sırasını koru. Skor anahtarı `mucadele:<id>`, en iyi süre `save.challenges` içindedir.

Yetenek Parkurlarında `Challenge.power` değeri `challengeLevel` üzerinden `LevelDef.power` alanına geçer.
`step` havada yeni zıplama basışıyla ek sıçrayış ve Dash hakkı verir. `echo` ilk Dash'ten sonra havada ikinci Dash'e izin verir.
`powerReady` inişte yenilenir. Güç olmadan sıradan bölüm davranışının korunduğunu `tests/sim.test.ts` ile denetle.
Çözücünün `scripts/solver.ts` içindeki güç durumunu ve ek hamleleri haritayla birlikte kontrol et.

## 2. Harita

- 24 satır ASCII, bütün satırlar aynı uzunlukta; `from: 0, to: 0`, `map: [...]`. Tam bir `P`, en az bir `E`, bayrak `F`.
- Parkurda toplanan, konuşan ve final işareti yok: `C $ ! n ? @ & Q G` yasak (`K` anahtar bulmacası serbest). `tests/courses.test.ts` bekler.
- Her parkur **tek fikir** işler: önce güvenli yerde öğret (dibi taş), sonra dikenin / derin suyun üstünde sına, sonda ikinci bir mekanikle birleştir. Efsane'de birleşim baştan gelir, dinlenme azdır.
- Öğretici alanlarda [bölüm kurallarını](../../rules/bolumler.md) gözet. Güvenli inişte 2 karo baş payı bırak. Bayrak aralığı en çok 75 karo olsun.
  Yetenek Parkurlarındaki geniş aralıkları `game/powerCourses.ts` teras örnekleri ile karşılaştır. Gerekli ek hamleyi çözücüyle sınamadan mesafeyi kesinleştirme.
  Ok hattına bayrak koyma. Raylı platform çiftleri eşit aralıklı ve ters fazlı olsun. En çok iki sandık kullan.
- Çözücü düşman ve boss'u görmez, "aşağı" tuşuna basmaz; dönen platform ve tokmak durum sayısını katlar: yavaşsa sadeleştir.
- [Ortak çalışma](../../../CLAUDE.md#ortak-çalışma) sırasında tema dosyalarını ayrı paylaştır. Aynı dosyaya eklenecek parkurları tek kişi birleştirir.
  Her görevde kademe, kimlik, ölçü, mekanik ve beklenen kanıtı belirt. Ortak dizileri ana oturum birleştirir.

## 3. Kanıt ve madalya

1. `node scripts/kos.mjs scripts/verify-challenges.ts <id>` OK (büyük parkurda `BUDGET=40000`); yazdırdığı süre `par` olur (bir ondalık).
2. Madalya: `npx tsx scripts/fast-time.ts <id>` (en hızlı makro yolu; büyük parkurda `BUDGET=40000`, "bütçe" yazmamalı) → yazdırdığı `öneri` (hızlı süre × 1,15, yukarı) `gold` alanına. `par` altına dayanmaz (çözücünün ilk bulduğu yol, en hızlısı değil). Gümüş ×1,5, bronz ×2,2 altından türer. Yol düşman ya da okla ölüyorsa (`yol N kez ölür`) × 1,3 kullan; varamazsa `SPEED=120` dene. Ölçülmüş usta koşusu (× 1,08) daha sıkıysa o kalır. `tests/courses.test.ts` altının hile önleme alt sınırının 1,3 katından büyük olduğunu bekler.
3. Hile önleme alt sınırı haritadan hesaplanır (`minScoreMs`); ayrı iş yok. `npx vitest run tests/courses.test.ts tests/antiCheat.test.ts`.
4. [Ekran turunda](../ekran-turu/SKILL.md) parkurun bağlı olduğu menüyü, kartını, kilit gerekçesini ve güç anlatımını incele.

## 4. Metin

Parkur adı Title Case, şehrin gerçek bir yeri ("Kaz Dağı Termalleri"). İngilizcesi `lib/ui.en.ts`te (`t(c.name)` ile çevrilir). Yeni başlık ya da
kilit metni eklersen o da TR + EN.

## 5. Bitiş

Parkur kimliğini, çözücünün yazdırdığı sonucu ve madalya sürelerini ana oturuma bildir. Çıktıda beklenen kimliği ara.
Yayın istenmişse son doğrulama [yayın rehberinde](../yayinla/SKILL.md).

## Öğrenilenler

- **Her duvar tırmanılır** (`sim.ts` "tırmanma sekmesi": duvara doğru basılı sekiş aynı duvara döner): yüksek duvar ya da sandık basamağı
  tek başına yolu kapatmaz. Mekaniği zorunlu kılan şey genişliktir: dash'le de aşılmayan dikenli çukur (≥ 9 karo; koşu + zıplama + dash ~7),
  göğe dayanan duvar ya da baş payı 2 karoluk koridor. Sandık bu yüzden zor zorunlu olur: delikten düşen oyuncu düşerken dash'le ~2,5 karo
  aşar, coyote + dash kenardan ~4 karo (Aralık 2026, ustalik.ts tasarlanırken sandık bırakıldı).
- Mekaniğin gerçekten gerektiğini kanıtla: haritadan mekaniğin karakterini silip çözücüyü küçük bütçeyle koş (FAIL beklenir). Halka (`9`),
  halat (`L`), kapı (`1 2 3`) silinince ustalik.ts parkurları geçilemedi; tüysüz deneme bütçeyi yer, onu 10 karoluk çukurun ölçüsü kanıtlar.
- Haritayı elle değil küçük bir Python üreteciyle kur (çukur, sütun, tepeye dayanan duvar, halat işlevleri): satır uzunluğu hep eşit kalır,
  bayrak aralığı ve bant inişi payı gibi ölçüler kodda görünür.

## Bitti

- `node scripts/kos.mjs scripts/verify-challenges.ts <id>` OK ve `par` onun yazdırdığı süre (bir ondalık).
- `gold` `fast-time.ts` önerisinden; `npx vitest run tests/courses.test.ts tests/antiCheat.test.ts` geçti (altın hile önleme alt sınırının 1,3 katından büyük).
- Mekaniğin gerçekten gerektiği kanıtlandı: karakteri silinmiş haritada çözücü küçük bütçeyle FAIL verdi (komut ve çıktı raporda).
- Parkur adı ve kilit metni TR + EN; menüdeki kartı ve kilit gerekçesi ekran turunda görüldü; `bash scripts/check.sh` geçti.

## Kaçınılacak Hatalar

- Aralık 2026 (ustalik.ts): yüksek duvar tek başına yolu kapatır sanıldı, her duvar tırmanılır; mekaniği zorunlu kılan genişliktir (≥ 9 karo dikenli çukur ya da göğe dayanan duvar).
- Altını `par`dan türetme: `par` çözücünün ilk bulduğu yoldur, en hızlısı değil; altın `fast-time.ts` önerisinden gelir (3. adım).
