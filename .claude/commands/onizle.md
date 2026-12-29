---
description: Oyunun içinden ekran görüntüsü al ve bak (şehir, yer, cihaz)
argument-hint: "<şehir> [start|arrival|boss|npc:0|x,y] [--telefon|--dikey|--memo|--en]"
---

1. Açık bir dev sunucusu kullan (ortak sunucu 3101; Next aynı klasörde ikincisini reddeder). Hiçbiri yoksa arka planda başlat:
   `npm run dev -- -p 3101`.
2. `node scripts/preview.cjs $ARGUMENTS` çalıştır (port kendiliğinden bulunur, boş kare yeniden denenir, çıktı yolunu komut yazar;
   Mac'te Playwright yolu: `.claude/rules/verification.md` "Önizleme"). Dosyayı Read ile aç ve gördüğünü
   üç maddede söyle: iyi duran, bozuk duran, emin olmadığın.
3. Çizimin kendisine bakılacaksa `node scripts/art/sheet.cjs` (bütün kılıklar ve boss’lar tek föyde).
