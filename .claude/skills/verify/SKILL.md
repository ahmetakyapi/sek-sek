---
name: verify
description: Sek-Sek'te bir değişikliğin gerçekten çalıştığını commit'ten önce gösterir — taze klondan kur, oyunu aç, değişen yeri oynat, düşmesi gereken bir şeyi dene, çıktıyı ya da ekran görüntüsünü rapora koy. "Çalışıyor mu", "doğrula", "bitti mi", commit ve PR öncesinde kullan. Ayrıntılı zincirler /dogrula ve ekran-turu'nda; bu skill giriş noktasıdır.
---

# Verify — Değişeni Çalıştır, Kanıtı Göster

"Bitti" = `bash scripts/check.sh` geçti ve aşağıdaki kanıt rapora girdi. Kanıt
çıktıdır, cümle değil: geçti demek için komut çıktısı, ekran için görüntü yolu.

## 1. Taze Klondan Kur

```sh
npm ci --no-audit --no-fund
bash scripts/check.sh            # tip (ölü kod dahil) + city-check + etkilenen testler; motor değiştiyse nöbetçi şehirler de (dakikalar)
npx tsx scripts/changed.ts --plan  # değişiklik hangi testlere ve şehirlere dokunuyor
```

Motor (`sim.ts`, `boss.ts`, `solver.ts`) değiştiyse check.sh'i arka planda başlat, bitiş bildirimini bekle; o sürerken koda dokunma, sonuç başka sürümü
anlatır. Önce `changed.ts --plan` ile ne koşacağını gör.

Gerçek veritabanı gerekmez: skor testi bellek içi Postgres kullanır; `.env*`
okunmaz, istenmez.

## 2. Değişen Yeri Çalıştır

| Değişen | Çalıştır |
|---|---|
| Şehir haritası, meydan yolu, boss | `npx tsx scripts/city-quick.ts <id>` → `/dogrula <id>` (verify-all zinciri, `JOBS=2`, kendi `OUT`'u) |
| Fizik, çözücü, mekanik | `/dogrula karo:<harf>` (etkilenen şehirler), motor değiştiyse nöbetçi şehirler (`test:degisen` kendisi seçer; bütün şehirler toplu koşulmaz, kullanıcı kararı) |
| Menü, ekran, metin, dokunmatik | [ekran-turu](../ekran-turu/SKILL.md) (`scripts/audit-menus.cjs`, 390 ve 1280 genişlik, TR + EN) |
| Çizim, oyun içi görünüm | `node scripts/preview.cjs <id> [yer] <çıktı.png>` (`--telefon` ile de), görüntüyü Read ile aç |
| Kayıt, skor, hile önleme | `npx vitest run tests/cloud.test.ts tests/scores.test.ts tests/antiCheat.test.ts` |

## 3. Düşmesi Gerekeni Dene

Her değişiklikte bir olumsuz deneme: kapalı kapı anahtarsız açılmamalı, sahte
skor reddedilmeli, eski kayıt yeni sürümde yüklenmeli, `.web.ts(x)` dosyası iOS
derlemesine girmemeli. Denemenin komutunu ve sonucunu yaz.

## 4. Taze İnceleme

Büyük değişiklikte (birden çok dosya, şehir dalgası, kayıt ya da sim) birleştirmeden önce `kod-inceleyici` ajanına
yalnız diff aralığını ve `REVIEW.md`'yi ver; yazanın gerekçesini verme. Bulguları rapora ekle.

## 5. Rapor

Değişen dosyalar · koşan komutlar ve son satırları · görüntü yolları · koşmadığın
adım "koşmadım" diye (çoğu zaman `npm run build` ve tam `verify-all`; CI ya da
yayın zinciri koşar).

## Bitti

`bash scripts/check.sh` "hepsi geçti" yazdı, 2. adımdaki satır(lar) koştu ve çıktısı rapora girdi, 3. adımdaki olumsuz
deneme yapıldı, koşmayan adım "koşmadım" diye yazıldı. Bu dördünden biri eksikse "bitti" denmez: çıktısız rapor geri gönderilir.
