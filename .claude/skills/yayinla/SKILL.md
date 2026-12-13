---
name: yayinla
description: Sek-Sek için yayın istendiğinde son birleşik sürümü doğrula, tek commit hazırla ve dağıtım sonucunu denetle.
argument-hint: "[değişen şehirler]"
---

# Yayınla

Değişen şehirler `$ARGUMENTS`. `main` dalına push Vercel dağıtımı başlatır. Yetki kapsamını ve hedef dalı mevcut görevden al.
[Ortak çalışma](../../../CLAUDE.md#ortak-çalışma) sırasında ara commit ve push yapma. Son doğrulama ile yayın ana oturumundur.

## 1. Birleşik sürümü doğrula

- Tüm ajanların değişiklikleri geldikten sonra `git status --short`, `git diff --check` ve değişen dosyaları gözden geçir.
  İlgisiz kullanıcı değişikliklerini, sırları ve geçici dosyaları dışarıda tut.
- [Altın kurallardaki](../../../CLAUDE.md#altın-kurallar) zinciri sırayla uygula. Derlemeden önce şehir kontrollerini
  `HIZLI=1 OUT="$(mktemp -d)" bash scripts/verify-all.sh <id ...>` ile çalıştır. Bu seçenek betikteki tam test ile derleme tekrarını kaldırır.
  Kimlik verilmezse betik `LEVELS` üzerinden Türkiye'yi tarar. Yurt dışı için ilgili kimlikleri açıkça ver.
  Ortak fizik ya da çözücü değişikliğinde etkilenen defterleri `ALL_LEVELS` üzerinden kapsa.
- `npm run verify:levels` ve `verify:respawn` 107 şehri tek süreçte tarar; yavaş şehirlerle (Konya ~10 dk) bir saati aşar.
  İkisi de tek şehir kimliği alır: kimlikleri `ALL_LEVELS`'tan çıkarıp `xargs -P4 -I{} npx tsx scripts/verify-levels.ts {}` ile çekirdek
  sayısı kadar paralel koş, ağır tarayıcı ölçümlerini (`verify-perf`) aynı anda koşma (13 Aralık 2026).
- Yeni veya değişen şehirde `verify-chase`, `audit-difficulty`, `audit-clearance` ve `npx tsx scripts/city-check.ts <id>` sonuçlarına bak.
  API için [sunucu kurallarını](../../rules/sunucu.md), ağır paket ve sunucu dosyası değişikliğinde [yayın boyutunu](../../rules/yayin.md) denetle.
- Görsel değişiklikte [ekran turunu](../ekran-turu/SKILL.md) izle. Kamera ve çizim için [akıcılık kurallarını](../../rules/akicilik.md) uygula.
  Bir kontrol başarısızsa nedeni gider, son sürümde etkilenen kontrolleri yinele. Doğrulama bitmeden hiçbir dala push yapma.

## 2. Tek commit ve yayın

- Yalnız görevdeki dosyaları hazırla. `git diff --cached --check` ile hazırlanan farkı ve `git diff --cached` ile içeriğini incele.
  Türkçe başlık için `feat|fix|refactor|docs(kapsam): açıklama` biçimini kullan. Gövdede değişiklikleri maddele, model adı yazma.
- İstek kapsamındaki tek commit'i doğrulanmış hedefe bir kez gönder. PR istendiyse tek PR ve tek CI koşusu ilkesini koru.
- Dağıtım yetkisi varsa Vercel'de ilgili commit'in durumunu denetle. `ERROR` durumunda derleme ve göç günlüklerini incele.
  `READY` sonrasında `curl -sI https://sek-sek.vercel.app` ile ana sayfada ve değiştiyse `/sehir/<id>` adresinde HTTP 200 ara.
  HTTP yanıtı oynanışı kanıtlamaz. Sonucu, doğrulamaları ve açık kalanları kısa bildir.
