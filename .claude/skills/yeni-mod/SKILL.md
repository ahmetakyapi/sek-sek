---
name: yeni-mod
description: Sek-Sek'e yeni oyun modu ekle (Modlar ekranında kutucuk, kurulum ekranı, kurallar, bitiş, kayıt, isteğe bağlı sunucu sıralaması). "Yeni mod", "şöyle bir oyun kipi", "Boss Rush gibi bir şey" dendiğinde kullan.
argument-hint: "<modun adı ve fikri>"
---

# Yeni Mod

Mod: $ARGUMENTS

Kalıcı kural: mod ilerlemeye, şehir rekoruna ve deftere dokunmaz (`.claude/rules/modes.md` "Yeni mod", "Modlar ekranı";
`.claude/rules/server.md` "Her moda sıralama"). Modlar ekranının düzen kuralları (tek rozet, tek durum satırı, aile grupları) `modes.md`'de.
Önce benzer bir modu örnek al: tek şehirde kurallı koşu için Kurallı Koşu / Sinir Bozucu (`lib/extras.ts` `DAILY_RULES`),
şehirler zinciri için Boss Rush (`rushRef`), kesit için Mücadeleler (`challengeRef`), sakin gezinti için Sakin Gezi (`customRef` + `LevelDef.calm`).

## Akış

| # | İş | Kapı |
|---|---|---|
| 0 | Var olan kutucuğun çeşidi mi, yeni kutucuk mu? Kurala ve süreye tek cümle | on kutucuktan biri seçili; neden ayrı kutucuk gerektiği yazılı |
| 1 | İskelet ve saf mantık | `npx vitest run tests/<id>.test.ts` geçti |
| 2 | Modlar ekranı, oyun akışı | `npx tsc --noEmit` temiz (eksik kayıt derlenmez) |
| 3 | Sıralama (gerekiyorsa) | `scores` ve `antiCheat` testleri geçti |
| 4 | Ekran turu, metin TR + EN | `audit-menus.cjs` yedi boyutta taşma 0 |

Yarıda kalan iş: `grep -rn "TASLAK\|DRAFT" lib components tests` ve `npx tsc --noEmit` kalan yerleri satırıyla söyler.

## 0. İskelet (tek komut)

`npx tsx scripts/new-mode.ts <id> --ad="Rüzgâr Koşusu" --ad-en="Wind Run" --kutucuk=kural [--zorluk=1|2|3] [--siralama] [--kisi=2]`
katalog kaydını (`lib/modeHints.ts`), İngilizcesini, `lib/<id>.ts` mantığını ve testini TASLAK değerlerle yazar; önce `--kuru` ile bak. Ardından
`npx tsc --noEmit`: `components/Modes.tsx`te eksik üç kaydı (`open`, `actions`, `V`) satırıyla gösterir. Günlük bir çeşitse iskelet yerine
`lib/dailyPlus.ts` `PLUS_MODES`a eklenir (kart, sekme ve kayıt oradan türer). `TASLAK` / `DRAFT` kalmadan bitmez.

## 1. Saf mantık önce (testli)

- Kurallar, skor ve seçim saf işlev olarak `lib/extras.ts`'e ya da kendi `lib/<mod>.ts` dosyasına yazılır. Fizik değişiyorsa
  `LevelDef` bayrağıyla yazılır (`ruleLevel` kalıbı) ve yalnız kanıtlanmış şehirlerde açılır (`*_OK` listesi + `scripts/verify-rage.ts` kalıbı).
- Testi `tests/extras.test.ts` (ya da yeni test dosyası) yazılır: deterministik seçim, skor, birleşme (`merge*`), temizleme (`clean*`).
- Kayıt gerekiyorsa `lib/storage.ts`: `Save` alanı, `CLOUD_KEYS`, `mergeSaves` (hiçbir ilerleme kaybolmaz), `cleanIncoming`, `clearProgress`.
  Yazım her zaman `persist(s => …)` ya da `patch({…})` ile yapılır, render anındaki `save` kopyasıyla yazılmaz.

## 2. Modlar ekranı (hepsi birlikte)

- `lib/modeHints.ts`: `ModeId`, `NAME`, `MODES` (zorluk, kişi, sıralamalı mı, `isNew: true`, `howto` adımları, `tags`), gerekiyorsa `recommend`;
  modu `TILES`te doğru kutucuğun `variants`ine yaz (on kutucuk: Kurallı Koşu, Sinir Bozucu, Mücadeleler, Speedrun, Bölge Kupası, Boss Rush, Düello, Co-op,
  Keşfet, Atölye). Yeni kutucuk yalnız gerçekten yeni bir oyun biçimiyse; `TILE_ORDER` sayı tuşlarına bağlıdır.
- `components/Modes.tsx`: `ModesHub` `V` kaydına çeşidin açıklaması, durumu, çizimi, ilerlemesi ve 🏆 (`rank`); `open` ve `actions` kayıtlarına aç/başlat.
  Kilitliyse nasıl açılacağını söyler. Çeşit sayfası ve arama kendiliğinden gelir.
- İlk girişteki "Nasıl Oynanır" kartı `howto`dan gelir.

## 3. Oyun akışı

- `components/Game.tsx`: `Screen` türüne kurulum ve bitiş ekranları; mod başlatıcı (`start<Mod>`), ilgili ref'i doldurur ve öbürlerini boşaltır.
  `finish()` içinde kendi dalı. HUD ve Mola'da `modeLabel`. Mola eylemleri (Checkpoint, Baştan Başla, Çıkış) modun kuralına uysun:
  kuralda checkpoint yoksa düğme kapalı, tek haklıysa çıkış onayı bunu söyler.
- Menüye dönüşte ref'ler sıfırlanır (`useEffect` "menüye dönünce koşu ve mod biter" listesine yeni ekranı ekle).
- Geri düğmesi `pixel-btn back-btn` + `data-back`. Metin `t('…')` + `lib/ui.en.ts`, başlık ve düğmeler Title Case.
- Şehir seçecekse `components/CityPicker.tsx`, yolcu seçecekse `components/HeroPicker.tsx` (yeniden yazma).

## 4. Sıralama (yalnız karşılaştırılabilir skorsa)

`lib/scoreKey.ts` anahtar · `lib/antiCheat.ts` `minScoreMs` alt sınırı · `app/api/scores/route.web.ts` parseRun + GET ·
`tests/scores.test.ts` (güvenlik blokları dahil: CSRF, hız sınırı) · Skor Tablosu sekmesi. Rastgele içerikli modlar sunucuya girmez.

## 5. Kanıt

- `npx tsc --noEmit --noUnusedLocals --noUnusedParameters`, push'tan önce `npm run test:degisen` (etkilenen testler; tam `npm test` ~1 dk).
- [Ekran turunda](../ekran-turu/SKILL.md) Modlar kutucuğunu ve yeni ekranı yedi boyutta incele.
  `scripts/audit-menus.cjs` içindeki `SCREENS` listesine yeni akışı ekle. Mola, Devam Et ve Çıkış'ı denetle.
- Fizik bayrağı eklediysen `*_OK` listesindeki her şehirde `node scripts/run.mjs scripts/verify-rage.ts <kip> <şehir>` (şehirleri ayrı süreçlerde, `xargs -P`).
- Sürüm notu: `lib/releaseNotes.ts` `RELEASE_NOTES` (yeni şehirle geliyorsa). Kuralı `.claude/rules/modes.md`'ye kısa bölüm olarak yaz
  (CLAUDE.md'ye yalnız "Konu kuralları" tablosunda gerekiyorsa bir sözcük); yeni dosya açtıysan kuralın `paths:` listesine ekle.
- [Ortak çalışmada](../../../CLAUDE.md#ortak-çalışma) saf mantık ve testleri ayır. `Game.tsx`, `Modes.tsx` ve `lib/extras.ts`
  için yazma sorumluluğunu netleştir. Son doğrulama ve istenen yayın ana oturumundur.

## Öğrenilenler

- **Kutucuk değil çeşit (Modlar sadeleşmesi, 5 Aralık 2026).** Modlar ekranı 22 kutucuktan 10'a indi: birbirinin çeşidi olan modlar (Boss Rush / Kâbus / Çifte / Kule,
  Mücadeleler / Kum Saati…) tek kutucuğun çeşit sayfasında durur. Yeni mod önce var olan kutucuğa çeşit olarak girer. Mod kaldırırken kayıt alanını ancak
  kullanıcı isterse sil (27 Aralık 2026: `dropRetired`), kazanılmış başarımı koru; ekranı, akışı, metni, testini ve motor dalını birlikte çıkar.

- **İki ölçütlü sıralama (Kum Saati, 4 Aralık 2026).** Skor tablosu yalnız en kısa `time_ms`i tutar (`least`). "Çok olan önde, eşitse kısa süre" gerekiyorsa
  sütun ekleme: iki değeri tek sayıya yaz (`(MAX − n) × 10⁷ + ms`, 2³¹'in altında kalsın), GET'te geri çöz; sıra, rekor ve "sıran" sorguları değişmeden çalışır.
  Sunucu doğrulaması koşunun kendi kuralından türesin (`kumCheck`: alt sınırlar toplamı, bankaya sığma); `minScoreMs` o önek için 0 döner.
- **Tarihe bağlı seçime kural eklemek (güç kuralları, 5 Aralık 2026).** `dailyRun` / `eventFor` gibi sunucunun da yeniden hesapladığı seçimlerde havuzu
  doğrudan büyütme: günlükte `dailyRules(gün)` gibi kapılı havuz (kapı yarın ya da sonrası), dönem zincirinde `sizeAt` büyüme satırı. Testte kapıdan önceki her günü
  eski formülle karşılaştır (sabit beklenen değer şehir listesine bağlıysa yeni şehirle bozulur; kural formülü bozulmaz). Yetenek veren kural bile çözücüyle kanıtlanır:
  basılı zıplama süzülünce makrolar başka yere iner.
- **Havuz büyütmek seçimi kaydırır.** `periodPick` havuz boyuna bağlıdır: sona görev eklemek bile bugünün seçimini değiştirir (sayaçlar ve `g:` bitleri başka
  görevi gösterir). Yeni öğe için `DAILY_GROWTH` / `WEEKLY_GROWTH`e `[yarın ya da gelecek pazartesi, eski boy]` yaz; testte eski günlerin eski havuzdan seçtiğini sına.

## Bitti

- Saf mantığın testi (`tests/extras.test.ts` ya da yeni dosya) geçti; tarihe bağlı seçimde kapıdan önceki günler eski formülle karşılaştırıldı.
- Kayıt alanı varsa `mergeSaves` ve `cleanIncoming` testi eski kaydı yükledi (`npx vitest run tests/cloud.test.ts`).
- Sıralamalıysa `npx vitest run tests/scores.test.ts tests/antiCheat.test.ts` geçti; rastgele içerikli mod sunucuya girmedi.
- Modlar kutucuğu ve yeni ekran `audit-menus.cjs` `SCREENS`te, ekran turunda yedi boyutta görüldü; `bash scripts/check.sh` geçti.

## Kaçınılacak Hatalar

- 2026-12-29: menüde oyun döngüsü boşuna çiziyordu; yeni menü ekranı `Game.tsx` `PAINTED` kümesine eklenir, yoksa arkada boyalı sahne yerine oyun çalışır.
- 2026-12-05 (güç kuralları): tarihe bağlı havuzu doğrudan büyütmek bugünün ve geçmişin seçimini kaydırır, sunucu da aynı seçimi yeniden hesaplar; kapılı havuz ya da büyüme satırı yazılır.
