# İnceleme Talimatı

<!-- Code Review ve /code-review bunu varsayılan daldan okur; PR kendi kuralını değiştiremez. Kısa kalır. -->

Bu depoda hata demek: oyuncunun kaydı ya da satın aldığı kılık kaybolur, bir şehir
çözülemez olur ya da oyuncuyu bir yerde sıkıştırır, skor tablosuna sahte skor girer
ya da bir oyuncunun verisi başkasına görünür, sunucuya ait kod (`.web.ts(x)` dışında
`DATABASE_URL`, `/api`) iOS derlemesine sızar. Bunlara giden her bulgu Önemli'dir.

- Davranış hakkındaki her iddia dosya ve satırla kanıtlanır.
- Hata bir desenin parçasıysa söyle; bütün şehirlerdeki örnekleri düzeltilsin.
- Şehir haritası, `game/sim.ts`, `game/boss.ts` ya da `scripts/solver.ts` değiştiyse
  etkilenen şehirler için `verify-all` çıktısı PR'da olmalı; yoksa Önemli.
- Kayıt anahtarı (`lib/storage.ts`, `lib/cloud.ts`) ya da harita sürümü değiştiyse eski
  kaydın yüklendiğini gösteren test arar.
- Oyuncuya görünen yeni metin TR + EN ikisi birlikte ve başlıklar Title Case;
  eksikse Önemli değil, Ufak Not.
- Kilit dosyaları, üretilmiş görseller (`public/resimler/`, föyler) ve CI'ın
  zaten denetlediği tip/test hatalarını atla.
- Üslup ve adlandırma Ufak Not'tur; en çok beş tane yaz.
- Yeniden incelemede yalnız değişene bak; en çok iki tur.
- İncelemeyi kodu yazan oturum değil `kod-inceleyici` ajanı (`.claude/agents/kod-inceleyici.md`) ya da `/code-review` yapar.
