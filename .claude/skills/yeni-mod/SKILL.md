---
name: yeni-mod
description: Sek-Sek'e yeni oyun modu ekle (Modlar ekranında kutucuk, kurulum ekranı, kurallar, bitiş, kayıt, isteğe bağlı sunucu sıralaması). "Yeni mod", "şöyle bir oyun kipi", "Boss Rush gibi bir şey" dendiğinde kullan.
argument-hint: "<modun adı ve fikri>"
---

# Yeni Mod

Mod: $ARGUMENTS

Kalıcı kural: mod ilerlemeye, şehir rekoruna ve deftere dokunmaz (`.claude/rules/modlar.md` "Yeni mod", "Modlar ekranı";
`.claude/rules/sunucu.md` "Her moda sıralama"). Modlar ekranının düzen kuralları (tek rozet, tek durum satırı, aile grupları) `modlar.md`'de.
Önce benzer bir modu örnek al: tek şehirde kurallı koşu için Kurallı Koşu / Sinir Bozucu (`lib/extras.ts` `DAILY_RULES`),
şehirler zinciri için Boss Rush / Maraton (`rushRef`), kesit için Mücadeleler (`challengeRef`), sakin gezinti için Sakin Gezi (`customRef` + `LevelDef.calm`).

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
`tests/scores.test.ts` (güvenlik blokları dahil: CSRF, hız sınırı) · Skor Tablosu sekmesi. Rastgele içerikli modlar (Maraton gibi) sunucuya girmez.

## 5. Kanıt

- `npx tsc --noEmit --noUnusedLocals --noUnusedParameters`, çalışırken `npm run test:hizli` (~25 sn), push'tan önce tam `npm test`.
- `scripts/audit-menus.cjs` `SCREENS`'e yeni ekranlar; sunucu açıkken `ONLY=<ekran> node scripts/audit-menus.cjs`: dört boyutta taşma yok.
- Oyun içinden ekran görüntüsü (Playwright betiği ya da `scripts/preview.cjs`) ve Mola'yı açıp Devam Et / Çıkış'ı dene.
- `ONLY=modlar node scripts/audit-menus.cjs`: yeni kutucuk Modlar ekranını da taşırabilir (beş boyutta).
- Fizik bayrağı eklediysen `*_OK` listesindeki her şehirde `npx tsx scripts/verify-rage.ts <kip> <şehir>` (şehirleri ayrı süreçlerde, `xargs -P`).
- Sürüm notu: `components/Game.tsx` `RELEASE_NOTES` (yeni şehirle geliyorsa). Kuralı `.claude/rules/modlar.md`'ye kısa bölüm olarak yaz
  (CLAUDE.md'ye yalnız "Konu kuralları" tablosunda gerekiyorsa bir sözcük); yeni dosya açtıysan kuralın `paths:` listesine ekle.
- Kodu ajana yazdırıyorsan: ajan `Game.tsx`, `Modes.tsx`, `lib/extras.ts` gibi paylaşılan dosyada `Write` değil `Edit` kullanır.
- Yayın için `yayinla` yeteneği.

## Öğrenilenler

- **Kutucuk değil çeşit (Modlar sadeleşmesi, 5 Aralık 2026).** Modlar ekranı 22 kutucuktan 10'a indi: birbirinin çeşidi olan modlar (Boss Rush / Kâbus / Çifte / Kule,
  Mücadeleler / Odalar / Zincir / Kum Saati…) tek kutucuğun çeşit sayfasında durur. Yeni mod önce var olan kutucuğa çeşit olarak girer. Mod kaldırırken kayıt alanını,
  bulut birleşmesini ve başarımı silme (Maraton: `save.maraton` kaldı, başarım Gezgin Turu'na bağlandı); yalnız ekranı, akışı ve kullanılmayan metni sil.

- **İki ölçütlü sıralama (Kum Saati, 4 Aralık 2026).** Skor tablosu yalnız en kısa `time_ms`i tutar (`least`). "Çok olan önde, eşitse kısa süre" gerekiyorsa
  sütun ekleme: iki değeri tek sayıya yaz (`(MAX − n) × 10⁷ + ms`, 2³¹'in altında kalsın), GET'te geri çöz; sıra, rekor ve "sıran" sorguları değişmeden çalışır.
  Sunucu doğrulaması koşunun kendi kuralından türesin (`kumCheck`: alt sınırlar toplamı, bankaya sığma); `minScoreMs` o önek için 0 döner.
- **Tarihe bağlı seçime kural eklemek (güç kuralları, 5 Aralık 2026).** `dailyRun` / `eventFor` gibi sunucunun da yeniden hesapladığı seçimlerde havuzu
  doğrudan büyütme: günlükte `dailyRules(gün)` gibi kapılı havuz (kapı yarın ya da sonrası), dönem zincirinde `sizeAt` büyüme satırı. Testte kapıdan önceki her günü
  eski formülle karşılaştır (sabit beklenen değer şehir listesine bağlıysa yeni şehirle bozulur; kural formülü bozulmaz). Yetenek veren kural bile çözücüyle kanıtlanır:
  basılı zıplama süzülünce makrolar başka yere iner.
- **Havuz büyütmek seçimi kaydırır.** `periodPick` havuz boyuna bağlıdır: sona görev eklemek bile bugünün seçimini değiştirir (sayaçlar ve `g:` bitleri başka
  görevi gösterir). Yeni öğe için `DAILY_GROWTH` / `WEEKLY_GROWTH`e `[yarın ya da gelecek pazartesi, eski boy]` yaz; testte eski günlerin eski havuzdan seçtiğini sına.
