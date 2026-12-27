---
paths:
  - "game/content.en.ts"
  - "lib/ui.en.ts"
  - "game/flagMoments.ts"
  - "game/story.ts"
  - "components/**"
---

# Metin ve arayüz

- Durum metni sonucu, düğme yapılacak eylemi söyler. Giriş Yap giriş sekmesini, Üye Ol kayıt sekmesini açar.
  `SyncStatus` yalnız başarılı eşitlemeden sonra Eşitlendi yazar. Misafire cihazdaki kayıt ile ilgili bilgi ver.
- Her metin TR + EN: arayüzde `t('…')` + `lib/ui.en.ts`; bölüm metni `levels.ts` + `content.en.ts`;
  finalde `hints` / `hintsEn`, `npcs` / `npcsEn` yan yana.
- Başlık, alt başlık, düğme, rozet ve erişilebilirlik etiketi **Title Case**; paragraf ve ipucu cümle düzeni.
  Tek kelimelik yetim satır bırakma; nokta ya da ayraçla başlayan satır olmasın.
- Tabela ne yapılacağını söyler: en çok iki cümle ve 22 söz; boss tabelası en çok üç cümle ve 28 söz (26 Aralık 2026, `tests/checkText.test.ts`). Şehir insanı şehri anlatır, gizli köşeyi üstü kapalı fısıldar.
  Kişi adları oyun genelinde tekrar etmez. Tarih ve sayı içeren bilgiler doğrulanmış olmalı; emin değilsen yuvarla ("15. yüzyılda").
- Okunaklılık: gövde metni en az 14 px, yardımcı metin en az 11 px; soluk metin `text-muted`, daha soluğu yok.
- Yeni düğme ya da kutu telefonda yatay ekranda kontrolleri ve karakteri kapatmasın (`node scripts/preview.cjs <şehir> start out.png --telefon`).
- **Adlandırma.** Boss, mücadele, parkur ve bölüm parçasında kişi adı kullanma. Anlamı açık coğrafi adlar ve gerçek yapı adları kalabilir.
  Boss için her dilde kısa, şehir ve çizimle ilişkili bir unvan seç. Efsane ve kişi öykülerini şehir insanları anlatabilir.
  Ad değişikliği kullanıcı adlarına, yolculara veya ilgisiz kişilere taşınmaz. Ayrıntılar [boss rehberinde](boss.md).
- **Oyun terimleri Türkçeleştirilmez.** Türkçede de yaygın bilinen oyun ve yazılım sözleri olduğu gibi kullanılır:
  Boss, Boss Rush, Dash, Checkpoint, Skor, Mod, Rekor, Combo, Speedrun, Easter egg. "Patron", "bekçi" (boss anlamında),
  "atıl / atılma", "kontrol noktası" yazılmaz. Türkçe ek kesmeyle gelir: boss’u, boss’lar, dash’i, checkpoint’e.
  Fiil gerekiyorsa "dash at". Dünyadaki nesne kendi adıyla kalır (bayrak, tabela, hatıra, nazar boncuğu); terim, işlevin adıdır.
  Zaten yerleşmiş Türkçe karşılıklar (Bölüm, Ayarlar, Mola, Süre, Düşüş, Hayalet Koşu, Rahat Mod) değiştirilmez.
- Çerçeve hikâye: defter, sahafta bulunan bir **Gezgin**'in yol defteridir ("Yol Defteri"); "dede" anlatısı kullanılmaz.
- **İngilizce ekranda bakılır (24 Aralık 2026).** `AUDIT_LANG=en` oyunu gerçekten İngilizce açar, adımları sözlükten çevirir. İlk gerçek turda
  araç plakası "Pressure Plate", sıralamada "Katmandu (Tapınaklar Vadisi)" ve Düello'da kesilen ikinci kart çıktı. Aynı Türkçe sözcük iki anlama
  geliyorsa ya da sayının yanında İngilizcesi çoğulsa anahtar `{ek}` ile ayrılır (`'Plaka{ek}'`, `'Şehir{ek}'`). "1 keepsake" tekilini `makeT` yapar;
  sayılı İngilizce tümcede fiil kullanma ("Waiting for you: {n} cities"). `ALL_LEVELS`ten gelen ad ekrana `localize` ile yazılır. İmla İngiliz: Traveller, Colour.
- **Bilgi kartı, hatıranın bulunduğu yeri anlatır.** `facts` sırası toplanan hatıranın sırasıdır, `secret` gizli pulundur: hatıra Skytree'nin tepesindeyse o sıradaki
  kart Skytree'dir (52 şehirde kart başka yerde açılıyordu, 27 Aralık 2026). TR ve EN sırası aynıdır.
