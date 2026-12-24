# Yeni şehir: öğrenilenler (SKILL.md'den taşındı, 18 Aralık 2026)

Gerektiğinde oku; sık tuzakların kısa hâli `SKILL.md` "Sık tuzaklar" tablosunda.


- **Yeni boss yeni hamle ya da öfke evresi taşır (18 Aralık 2026).** Sekiz hareketin yanında dört yeni hamle var: `shield` (uzak uçta yanan tek plakaya
  basınca kırılan kalkan; mantık), `summon` (uzak uçtan sıra hâlinde yürüyen yaratıklar: üstlerinden atla), `quake` (çöken zemin parçaları: sahanlığa çık, arena sahanlığı otomatik),
  `teleport` (işaretli yere ışınlanır, iner, şok dalgası). Ayrıca `BossDef.fury`: can yarıya inince öfke evresi (hızlanır, listeye bu hamle
  eklenir). Yeni şehrin boss'u bunlardan en az birini taşır (Kolay şehirde değil); şehir fikrine göre: kalkan/zırh/kubbe/kapı → `shield`;
  sürü/kalabalık/yavru/arı → `summon`; deprem/çökme/buz/zemin → `quake`; ışık/ayna/duman/tüy → `teleport`. Tabela kalıbı, süreler ve botların
  geçici denemesi (`MOVES=… FURY=… TIER=… HP=… node scripts/kos.mjs scripts/bossbot.ts <şehir>`) `.claude/rules/boss.md` "Dört yeni hamle". `BOSS_TIME` ≤ 45 sn.
- **Boss'un sekiz hareketi var (5 Aralık 2026).** Eski beşine (`charge`, `dive`, `hop`, `burrow`, `throw`) üç yenisi eklendi:
  `sweep` (yere vurur, iki yana yerden dalga: üstünden atlanır), `rain` (yerde parlayan sütunlara gökten nesne düşer: çekilinir),
  `volley` (üç yüksek kavisli mermi aynı anda, yerleri işaretle belli: aralarında durulur). Yeni şehrin boss'unu şehrin fikrine göre
  seç: davul, çığ, dalga, deprem → `sweep`; balon, bulut, ağaç, kale burcu, buz sarkıtı → `rain`; tezgâh, kazan, mancınık, yemek
  savuran → `volley`. Arenanın sahanlığı `moves[0]`a bağlıdır (`charge` ise sahanlık): yeni hareketi ilk sıraya koyma, ikinci ya da
  üçüncü cana ver. Tabelada (`taunt`) kaçışı söyle ("yerden dalga gelir, üstünden atla", "yerde parlayan yerden çekil", "işaretlerin
  arasında dur"); mermi rengi `game/bossFx.ts` SHOT tablosuna (ön tamponda değil). Kanıt: `bossbot` dört bot, `verify-rush kabus|cifte <id>`.

- **Kural kanıtı yeni şehirde `--hepsi` ister (4 Aralık 2026).** `verify-rage.ts <kural> <şehir>` yalnız o kuralın listesindeki şehirleri dener;
  listede olmayan yeni şehri sessizce atlar ve hiçbir şey yazmaz. Yeni şehirde `node scripts/kos.mjs scripts/verify-rage.ts kanatli <id> --hepsi` gibi koş,
  OK verenleri listeye (`POWER_PROVEN`, `RAGE_PROVEN`…) yaz. Haritası değişen şehirde de yeniden koş.
- **Uçuş, hız ve süzülüş yeni şehirlerde de (4 Aralık 2026, kullanıcı).** Tüy (`4`), kanat halkası (`9`), termal (`V`) ve nitro (`T`, yalnız
  isteğe bağlı kestirme) ikinci defter şehirlerinin ana yolunda da kullanılır; metni (tabela, kişi, giriş, `features.ts`) haritadan sonra güncelle, madalyayı yeniden ölç.
- **Metin haritadan sonra.** Tabela, kişi, laf (quips), giriş, not ve `features.ts` metnini harita bittikten sonra haritaya göre gözden geçir.
  Metinde geçen mekanik haritada yoksa metin yalan söyler: Adıyaman'ın ilk metni "rüzgâr karşından eser" diyordu, haritada rüzgâr yoktu.
  `check-text` bunu yakalar; kişi sözlerini `--hepsi` ile gözden geçir.
- **Yeni mekanik önce, şehir sonra.** Mekanik yarımken çizilen harita kural değişince bozulur (Kastamonu'nun şelalesi).
- Termal, donan su, gelgit gibi saate bağlı mekanik çözücüyü yavaşlatır. Bölgeleri dar tut: Elazığ'ın ilk meydan yolunda havuz geniş ve derindi, çözücü 5 dk sürdü ve zayıf oyuncu takıldı.
- Pul ve nazarın yeri çözücüyü çok etkiler: bir karo kaydırmak 220 sn'yi 1,6 sn'ye indirdi.
- Zor ve Çok Zor şehirde verify-levels birkaç dakika sürebilir; CI yalnız değişen şehri denetler (tek iş, 60 dk), o yüzden önce yerelde tam koş.
- **Üç şehir tek sürümde (3 Aralık 2026):** ilk şehir `--surum` vermeden (yeni sürüm), sonrakiler `--sonra <önceki> --surum ayni --zorla`.
- Taslak harita `hints` sayısıyla uyuşmasa da derlenir (`addFinale` boşlukla doldurur). Sayıların birebir tuttuğunu `city-check` ve `check-text` söyler.
- **Harita ve içerik uyumu**
  - **Boss'u bossbot ile hemen ölç.** Gümüşhane'nin Maden Vagonu (tier 3, speed 1.15, w 28) "insan paylı" 220 sn ve 10 düşüş verdi; hız
    1,05'e inince 74 sn. Kardeş şehirlerin `BOSS_TIME`'ı (Bolu 67, Erzincan 82) ölçüdür; iki katını aşan boss'un hızını düşür.
  - **Kişi sırası haritadan gelir.** Pul çoğu zaman birinci parçada çıkıyor: "3. kişi pulu söyler" kalıbı tutmaz, pul ipucunu 1. ya da 2.
    kişiye ya da 2. tabelaya ver. Kişi adlarını haritadan önce seçip Hikâye diyaloglarını yazdıysan, kişinin durduğu yere uyması için
    adı/mesleği sonradan düzelt (Gümüşhane'de "Mağara Rehberi" Santa'da kaldı, "Harabe Rehberi" oldu).
  - **Ad seçerken bütün depoda ara:** `grep -rn "<Ad>" game lib components` (yalnız levels/finales değil; çok ad çoktan kullanılmış).
  - **Düşman harfi şehrin türüyle çizilir.** Tasarımcı `e`'yi "yaban domuzu" diye raporlasa da `art.ts` `enemyGround` Tekirdağ'da yengeçtir:
    tabela metnini art.ts'teki türe göre yaz. Dost hayvan/hatıra ile çakışan düşman türünü değiştir (Tunceli: bal şehri, uçan düşman arı → kuzgun).
  - **check-text "rüzgâr" sözcüğünü mekanik sayar:** rüzgârsız şehirde "rüzgâr gülü" de yazma ("taş kaide" gibi kur).
  - **Doğrulayıcıyı yavaşlatan şey çoğu zaman pul:** derin suyun ortasındaki ya da dalılan cepteki pul `verify-items`/`verify-levels`'ı
    dakikalarca uzattı (9 dk → 8 sn, 8,5 dk → 25 sn); pulu kıyıya ya da yolun yanındaki `%` cebine koy.
  - **Duvar sekmesi bacası düz zeminden 3 karo** (4 karoyu zayıf oyuncu çıkamadı; Manisa'da yandaki seki sayesinde geçiyor).
  - Hikâyeyi haritayla eş zamanlı yazabilirsin. Tabela ve kişi sözlerini harita tamamlanınca yeniden karşılaştır.
  - Donan suya bitişik gizli cep yapma (çözücü `frostHold`'u görmez; `bolumler.md`).
- **Birden çok şehri birlikte eklerken**
  - **Kanıt listesi tarih zincirini kaydırır.** RAGE_PROVEN Haftanın Etkinliği havuzunu besler: yeni şehri doğrudan eklemek geçmiş haftaların
    seçimini değiştirir. `lib/gorevler.ts` `LATE_CITIES` / `LATE_CITY_FROM` kapısıyla ekle; CHALLENGES'a kesit ekleme (günlük, turnuva, Gezgin, Kum Saati kayar).
  - **Çözücü sağa açgözlüdür.** Yolun dışında (halatla çıkılan dal, geri dönülen oyuk, sekinin dibindeki cep) kalan hatıra ya da pul
    `verify-levels`/`verify-items`'ın bütün bütçesini yakar (Düzce 10-13 dk → saniyeler). Hedefi zorunlu yolun üstüne al ("tünelin içinde
    basamak taşı, tavanda niş" kalıbı, Bilecik). 10 karoluk zorunlu tüy uçuşu `verify-enemies` tam botunda sınırda: 8 karo + tüyün yanında bayrak.
  - **Meydan yolunun son bayrağı arenanın bayrağına yakın olmasın:** `finales/index.ts` arenanın önüne kendi bayrağını koyar; meydan yolunun
    sağ ucundaki `F` ona 7-8 karo kalıp "iki bayrak en az 12 karo" testini düşürdü (Osmaniye, Kırşehir). Son bayrağı odanın ortasına koy, aralık 75'i de aşmasın.
  - **`look: 'usta'` bıyıklı erkek çizilir.** Kadın usta (Gaye Usta, Selma Usta…) `look: 'teyze'` olur; şartnamede kişinin cinsiyetini yaz.
  - **Hikâye soruları:** "Bu işi kimden öğrendiniz?", "Bu tezgâh ne zamandan beri burada?" gibi kalıplar çoktan kullanılmış; `tests/story.test.ts`
    aynı cümleyi yakalar, şehre özgü soru yaz.
  - Göletin ortasındaki tek satırlık taşın altında 1 karoluk su koridoru kalır ("alçak koridorlar" testi): taşı göl dibine dek uzat.
- **Arka plan katmanı yüksek çözünürlükte kurulur (5 Aralık 2026, görsel revizyon).** `buildLayers(city, k)` oyunda 2 katta çalışır:
  `rect` 1/k piksele oturur, `disc` gerçek yay olur. Yeni şehrin katmanında yamaç ve eğimi kesirli hesapla (`hills` gibi), daireyi
  `disc` ile çiz; tam sayılı döngüyle piksel piksel dizilen basamak (çatı, dokulu yamaç) oyunda basamaklı kalır. Sokak süsü ve
  tezgâh yine `rect`/`disc` ile yazılır, keskinleşme `prop()` ile kendiliğinden gelir (kural: `.claude/rules/cizim.md` "Keskin arka plan").
