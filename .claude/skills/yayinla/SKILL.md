---
name: yayinla
description: Sek-Sek'i canlıya al — son birleşik sürümü doğrula, tek commit hazırla, `main`e gönder, Vercel dağıtımını ve canlı sayfayı denetle. "Yayınla", "canlıya al", "main'e gönder", "deploy et", "push'la" dendiğinde kullan. Yalnız doğrulama isteniyorsa `verify` ya da `/dogrula`.
argument-hint: "[değişen şehirler]"
---

# Yayınla

Değişen şehirler `$ARGUMENTS`. `main` dalına push Vercel dağıtımı başlatır. Yetki kapsamını ve hedef dalı mevcut görevden al.
[Ortak çalışma](../../../CLAUDE.md#ortak-çalışma) sırasında ara commit ve push yapma. Son doğrulama ile yayın ana oturumundur.

## 1. Birleşik sürümü doğrula

- Tüm ajanların değişiklikleri geldikten sonra `git status --short`, `git diff --check` ve değişen dosyaları gözden geçir.
  İlgisiz kullanıcı değişikliklerini, sırları ve geçici dosyaları dışarıda tut.
- [Altın kurallardaki](../../../CLAUDE.md#altın-kurallar) zinciri sırayla uygula: `npm run typecheck` → `npm run test:degisen` → `npm run build`.
  Önce `npx tsx scripts/changed.ts --plan` ile etkilenen testleri ve şehirleri gör. Yalnız çizim, arayüz ya da metin değiştiyse şehir
  taraması koşmaz.
  Ortak fizik ya da çözücü değişikliğinde `npm run test:degisen -- --hepsi` bütün testleri ve bütün şehirleri dörderli paralel tarar;
  ağır tarayıcı ölçümlerini (`verify-perf`) aynı anda koşma. Değişen şehirlerde boss, kovalamaca ve zorluk için
  `HIZLI=1 OUT="$(mktemp -d)" bash scripts/verify-all.sh <id ...>`. Bu çalışmada geçmiş şehir adımı, fizik, çözücü ve o şehrin haritası
  değişmediyse yeniden koşmaz: özetini (`sha256sum`) başta al, sonda karşılaştır. Uzun taramayı ortak kod donar donmaz arka planda başlat.
- Yeni veya değişen şehirde `verify-chase` ve `npx tsx scripts/city-quick.ts <id>` sonuçlarına bak.
  API için [sunucu kurallarını](../../rules/server.md), ağır paket ve sunucu dosyası değişikliğinde [yayın boyutunu](../../rules/release.md) denetle.
- Görsel değişiklikte [ekran turunu](../ekran-turu/SKILL.md) izle. Kamera ve çizim için [akıcılık kurallarını](../../rules/smoothness.md) uygula.
  Bir kontrol başarısızsa nedeni gider, son sürümde etkilenen kontrolleri yinele. Doğrulama bitmeden hiçbir dala push yapma.

## 2. Tek commit ve yayın

- Yalnız görevdeki dosyaları hazırla. `git diff --cached --check` ile hazırlanan farkı ve `git diff --cached` ile içeriğini incele.
  Türkçe başlık için `feat|fix|refactor|docs(kapsam): açıklama` biçimini kullan. Gövdede değişiklikleri maddele, model adı yazma.
- İstek kapsamındaki tek commit'i doğrulanmış hedefe bir kez gönder. PR istendiyse tek PR ve tek CI koşusu ilkesini koru.
- Dağıtım yetkisi varsa Vercel'de ilgili commit'in durumunu denetle. `ERROR` durumunda derleme ve göç günlüklerini incele.
  `READY` sonrasında `curl -sI https://sek-sek.vercel.app` ile ana sayfada ve değiştiyse `/city/<id>` adresinde HTTP 200 ara.
  HTTP yanıtı oynanışı kanıtlamaz. Sonucu, doğrulamaları ve açık kalanları kullanıcıya düz cümlelerle anlat.

## Bitti

- Zincir çıktısı raporda: `npm run typecheck`, `npm run test:degisen` (gerekiyorsa `--hepsi`), `npm run build`, değişen şehirlerde `verify-all`.
- Tek commit, tek push; Vercel'de o commit READY; `curl -sI https://sek-sek.vercel.app` ve değişen `/city/<id>` 200.
- Değişiklik canlı sitede gerçek veriyle bir kez açılıp bakıldı (HTTP 200 oynanışı kanıtlamaz); açık kalanlar yazıldı.

## Kaçınılacak Hatalar

- 2026-12-13: Jaipur yayınında derleme skor kartında kırıldı; yeni şehirli yayında `npm run build` atlanmaz.
- 2026-12-14: her yayında 107 şehri çözücüyle taramak saatler aldı ve çizim değişikliğinde hiçbir şey yakalamadı; `changed.ts --plan` neyin koşacağını söyler.
