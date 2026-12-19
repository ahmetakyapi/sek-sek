---
description: Oyunun içinden ekran görüntüsü al ve bak (şehir, yer, cihaz)
argument-hint: "<şehir> [start|arrival|boss|npc:0|x,y] [--telefon|--dikey|--memo|--en]"
---

1. Açık bir dev sunucusu kullan (ortak sunucu 3101; Next aynı klasörde ikincisini reddeder). Hiçbiri yoksa arka planda başlat:
   `npm run dev -- -p 3101`.
2. `NODE_PATH=/Users/ahmetakyapi/.hammerspoon/node_modules node scripts/preview.cjs $ARGUMENTS` çalıştır (port kendiliğinden bulunur,
   boş kareyi kendisi yeniden dener) (çıktı yolunu komut yazar); dosyayı Read ile aç ve gördüğünü
   üç maddede söyle: iyi duran, bozuk duran, emin olmadığın.
3. Çizimin kendisine bakılacaksa `node scripts/art/sheet.cjs` (bütün kılıklar ve boss’lar tek föyde).
