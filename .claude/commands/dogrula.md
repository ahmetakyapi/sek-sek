---
description: Tam doğrulama zinciri (tip, test, bölüm, yeniden doğuş, boss, derleme); değişen şehirler ya da hepsi
argument-hint: "[şehir ...]"
---

Önce `npx tsx scripts/sehir-hizli.ts $ARGUMENTS` (saniyeler; hata varsa onu düzeltmeden çözücüye geçme). Sonra
`OUT="$(mktemp -d)" bash scripts/verify-all.sh $ARGUMENTS` komutunu çalıştır (argüman yoksa bütün şehirler; uzun sürer, arka planda koş ve
bitince sonucu özetle; başka ajanlar çalışıyorsa `JOBS=2`, yalnız bir yan değiştiyse `ADIMLAR=…`, ayrıntı `.claude/rules/dogrulama.md`). Argüman bir karo ise (`/dogrula karo:W`, lejant `bolumler.md`) şehirleri
`npx tsx scripts/sehir-bul.ts <karolar>` bulur: o mekaniğe dokunan şehirlerde zincir koşar. Zayıf oyuncu ITEMS ve ENEMIES'te oynanır; `node scripts/kos.mjs scripts/audit-difficulty.ts <id>` yalnız bu iki adım koşmadıysa gerekir.

Sonucu şehir başına tek satırlık tabloyla ver. Bir adım ✗ ya da ⏱ TIMEOUT ise `$OUT/<şehir>.log` dosyasının son
satırlarını göster ve nedenini bul; düzeltmeden "geçti" deme. Push etme: yalnız rapor.
