---
paths:
  - "lib/quests.ts"
  - "components/Shop.tsx"
  - "components/Shop.module.css"
  - "components/ShopBackdrop.tsx"
  - "lib/wardrobe.ts"
  - "components/HeroTurntable.tsx"
  - "components/Portrait.tsx"
  - "game/accessories.ts"
  - "game/accessoryDraw.ts"
  - "game/looks.ts"
  - "game/hairDraw.ts"
  - "game/stance.ts"
  - "game/portraitDraw.ts"
  - "game/heroDraw.ts"
  - "scripts/art/accessories.cjs"
  - "scripts/art/looks.cjs"
---

# Mağaza, görünüm, duruş

<!-- CLAUDE.md'den taşındı (26 Kasım 2026): bu dosya yalnız ilgili dosyalar okununca yüklenir. -->

**Mağaza.** `components/Shop.tsx` yedi yolcuyu destekler. `lib/wardrobe.ts` içindeki `offerIndex` aynı adlı seçenekleri eksene göre ayırır.
`suggestOutfit` yalnız kullanılabilir parçaları önerir. Karşılaştırırken ve denerken para harcanmaz.
Yolcuya ait görünümde baş, yüz ve sırtta birer parça (kombin, `Kit`; kayıtta `save.kits[yolcu]`) ve atkı rengi (`save.scarfs[yolcu]`, nazar boncuğuyla açılır).
Eski ortak `kit` / `accessory` / `scarf` ilk yüklemede (`normalizeSave`) iki yolcuya kopyalanır, okuma `kitOf(save, yolcu)` /
`scarfIdOf(save, yolcu)` ile (geriye düşer; bulut birleşmesi yolcu başına). Parçaların `for` alanı var: `for: 'uktun'|'memo'` yalnız eşleşen `CHARACTERS[id].pool` havuzunda görünür (her yuvada en az üç özel parça), alanı olmayan ortaktır. **Sahiplik yolcuya özgü**: `owned['uktun:fiyonk']`
(`ownedKey`, `hasAccessory`); düz kimlik (`owned['fes']`) karakter ayrımından önce alınmıştır ve iki yolcuya da açıktır. Para birimi
**parça**: hatıra, pul, nazar 1 · yenilen boss 2 · Usta Mührü 3 (`earned`); kazanç iki yolcuya da tamdır, her yolcunun cüzdanı kazanç
eksi kendi dolabında alınanların fiyatıdır (`walletOf(kazanç, owned, yolcu)`). Fiyatlar, bütün oyunun parçasıyla her yolcunun dolabının
tamamı (aksesuarlar + ücretli görünüm seçenekleri, `closetPrice`) alınacak biçimde, oyunun parçasının %80-100'ü (`tests/extras.test.ts` bekler; 21 Kasım 2026: görünüm gelince eski aksesuar fiyatları ~%30 indirildi). Co-op / Düello / Yarış'ta her oyuncu seçtiği karakterin kılığını giyer
(`Coop` / `Race` `looks`). Yeni aksesuar: `ACCESSORIES` (yuva, fiyat, `for`) + çizim: baş ve yüz parçaları `game/accessoryDraw.ts`
(`drawHeadItem` / `drawFaceItem`: tek yazım, `HeadFrame` ile hem oyundaki karakter hem portre çizer), sırt parçaları aynı dosyada
oyun ve portre için ayrı (`drawHeroBack`, `drawPortraitBack`); eski ortak parçalar heroDraw içinde. Portre kişiyi `drawHero`'nun ön görünüşüyle çizer (22 Aralık 2026), ayrı portre yüzü yok. Föy:
`node scripts/art/accessories.cjs`. `seals` verilen aksesuar parayla alınmaz, o kadar Usta Mührüyle açılır (Altın Defne Tacı: 10).
Yolcu (Uktun / Memo) şehir kartında seçilir; molada değişirse onayla şehrin başına dönülür (yalnız düz şehir koşusunda, `plainRun`).

**Görünüm ve duruş (21 Kasım 2026).** Mağaza iki sıra sekme: Kılık (Baş, Yüz, Sırt, Atkı) ve Görünüm (Saç, Ten ve Göz, Kıyafet, İfade, Duruş). Dokuz eksen
`game/looks.ts` LOOK_AXES (saf veri, çizimsiz): saç stili `hs` (ön saç `front` + arka saç `back`: kendi saçı, kısa, at kuyruğu, topuz, örgü, küt, kıvırcık, kazıma, omuz saçı;
`for` ile yolcuya özgü), saç rengi `hc`, ten `sk` (6), kıyafet rengi `oc` ve deseni `op` (çizgili, puantiyeli, ekose, yıldızlı, zigzag), göz rengi `ey`, ifade `ex`
(neşeli, uykulu, şaşkın, kurnaz, sevecen), bekleme duruşu `st`, koşu tarzı `rs`. Kayıt `save.looks[yolcu]` (`LookPrefs`, eksen → seçenek kimliği; yoksa ya da yolcunun
kendi değeriyse varsayılan görünüm, eski kayıt bozulmaz); bulutla (`CLOUD_KEYS`) yolcu ve eksen başına birleşir (`mergeLooks`), `cleanIncoming` / `normalizeLook`
bilinmeyeni düşürür, `clearProgress` siler. Mağaza giyileni `wornLook` ile yazar: her eksen açık yazılır, yoksa çıkarılan görünüm bulut birleşmesinde geri gelir. **Görünüm kombinle gezer**: `Kit.look` (kitOf birleştirir), bu yüzden `acc` / `accessory` geçen her yer (oyun, eş, portre,
profil) otomatik uyar; `kitKey` görünümü de içerir. `normalizeLook` aynı içeriği aynı nesneye tekilleştirir: `resolveSkin` (heroDraw) kimlik karşılaştırmasıyla önbellekler, kare başına nesne ayrılmaz.
Sahiplik `owned['uktun:hs:topuz']` (`lookKey`, `hasLook`; fiyatı 0 olan herkesin), cüzdan `walletOf` hepsini sayar, satın alma `Game.tsx` `buyLook`. Saç parçalarının
tek yazımı `game/hairDraw.ts` (arka saç ve topuz, `HeadFrame` ile oyun ve portre); ön saç biçimleri ve kazıma heroDraw içinde; desen `drawPattern`; ifade
göz / kaş / ağız heroDraw ve portraitDraw'da. Yeni seçenek: `LOOK_AXES` + (saç / renk ise) ilgili tablo + çizim, sonra föy `node scripts/art/looks.cjs [çıktı.png] [sac|renk|ifade|durus|kosu|taban]`.
Yeni aksesuarlar: Uktun kedikulak, tavsan, yildizgoz, kanat; Memo melon, kask, vizor, jet.
**Duruşlar** `game/stance.ts` (saf poz kodu, tampona yazar): `idlePose` = taban duruş (rahat, eller belde, kollar bağlı, eller cepte; "bakınır" ve "esneyip durur" aynı tabana
farklı hareket sırası verir) + nefes, göz kırpma, saç ve atkı esintisi; kıpırdamadan 3 sn sonra duruşun hareket sırası (etrafa bakınma, ayak oynatma, esneme, el sallama;
`STANCES.moves`, her hareket 6,6 sn'lik dilimde). Koşu tarzları `heroDraw.gaitInto(out, evre, hız, tarz)` (normal, sportif, tırıs: adım sıklığı ×2, tek omuz). `Pose`ta `head`, `gaze`,
`mouth: 'yawn'` alanları var. Oyuncu, Co-op eşi (`heroAnim`) ve hayalet (`drawGhostRun`) aynı kodu çağırır; hayalet kendi duruşunu bilmez (kayıtta yok), varsayılanı gösterir.
Poz tamponları `HeroAnim.out/tmp`, `Renderer.ghostPose`: kare başına poz nesnesi ayrılmaz (dash izi kopya alır). İniş sönümlü yaydır (`HeroAnim.landT`: çökme sonra hafif uzama),
kalkışta daha çok uzama, tepede yuvarlaklaşma. Mağaza önizlemesi `demoPose` (Döngü, Dur, Koş, Zıpla) oyundaki pozla aynı kodu kullanır.

**360° önizleme (26 Kasım 2026).** `components/HeroTurntable.tsx`: sürükle, ←/→ (çeyrek tur), Döndür; dört görüş (yan sağ, ön, yan sol,
arka) arasında hacimli dönüş + kısa çapraz geçiş (14 Aralık 2026, kullanıcı: önizleme de kâğıt gibi dönmesin): yan görüş komşusuna
yaklaştıkça oyundaki `drawHero` `yaw`'ıyla üç çeyreğe döner (öne dönerken göğüs bize, arkaya dönerken sırt; `YAW_SQUEEZE` %22 daralma),
ön ve arka görüş geçişte yalnız %20 daralır (`FRONT_SQUEEZE`); eskiden bütün gövde %62'ye eziliyordu. İki görüş yalnız ortada üst üste biner. Önden tam boy çizim
oyundaki `drawHero`'dur (yüz yandakiyle aynı kod); arkadan çizim yalnız Mağaza içindir: `game/heroTurn.ts` `drawHeroRear`, sırt eşyası oyundaki yan
çizimden (`heroDraw.ts` `drawBackGear`). Oyundaki karakter yan görünüşte kalır, yalnız yön değiştirirken bir an önden görünür (`.claude/rules/drawing.md` "Dönüş hacimlidir"). Yeni aksesuar ya da görünüm eklerken dört görüşte de bak.
Karakter galerisinde yazısız orijinal çizim indirilir. Mağazada saç, atkı ve satın alınan parçalar canlı çizimle gösterilir.
Portrelerin ilk karesi önbellekte (`components/Portrait.tsx`): sekme geçişinde boş kare yok.
**Başlık saça oturur. Değişti (19 Aralık 2026, kullanıcı: "şapkalar saça tam oturmuyor, özellikle kadınlarda").** Eskiden başlık sabit kaydırmayla
(`fringe` ise 2 birim yukarı) kafatası boyunda çiziliyordu: kabarık saçta tepede tünüyor, topuz kayboluyor, küt saçın yanları kenarın üstüne
taşıyordu. Şimdi `COVERS_HEAD` başlıklar için `game/hairDraw.ts` `hatSeat(id, ön saç, arka saç, yan mı)` saç hacminden bir oturuş verir
(`SEAT_FRONT` / `SEAT_SIDE` / `SEAT_BACK_*` saçın genişliği; `k` büyütme, `dx/dy` kayma, `line` saçın kırpıldığı hat): başlık `seatHat` ile
(orta, kenar) çevresinde büyür, saç `clipUnderHat` ile hattın üstünde kırpılır, tepe topuzu ve yüksek kuyruk ensede alçak topuza / kuyruğa
döner (`drawHairBack(..., hat)`, dönen önizlemenin arka görüşü). Kenarlı ya da yana yatık başlıkta taç tabanı kenardan
aşağıdadır: `FIT` başlığa özgü kenar, yarıçap, hat ve eğimi yazar (yazılmazsa `FIT_DEFAULT`; 21 Aralık 2026). Oyun, portre, dönen önizleme aynı tabloyu kullanır.
Yeni başlık ya da saç eklerken föye bak: `node scripts/art/hats.cjs [çıktı] [--yan|--portre] [--yakin] [--kilik=a,b] [--baslik=x,y]`.

**Günün Vitrini ve ödül atkıları (3 Aralık 2026).** Mağaza'nın ilk sekmesi "Vitrin": `vitrinFor(gün, yolcu)` her gün yolcu başına iki indirimli öğe (%35; aksesuar fiyatı ≥ 5,
görünüm ≥ 3, mühürlü yok, art arda iki gün aynısı yok). Alım `Game.tsx` `buyDeal`: `owned` + `odul['v:<gün>:<yolcu>']` biti; `walletOf` tam fiyatı düşer, fark `dealRefund` ile
geri eklenir (cüzdan `walletFor`: kazanç + mod parçaları + `rewardCoins` + `dealRefund`). Atkı sekmesinin altında "Ödül Atkıları" (`REWARD_SCARVES`: `sezon-01..12`, `hafta-*`;
`need: 0`, yalnız `rewardScarves(odul)` içindekiler seçilebilir). Atkı kimliği okunurken `ALL_SCARVES` kullan (`scarfFor`). Paylaşım kartı (`app/score/card`) atkı başına hazır portre
dosyası kullandığı için ödül atkısını varsayılan renkte gösterir (`lib/share.ts` bilerek SCARVES'la sınırlı).

**Setler, Alabileceklerin, Dolabım (5 Aralık 2026, kullanıcı: "toplu ürün varsa orada satın al çıksın, neleri alabileceği görünsün, üzerimizdekini değiştirebilelim, ürün sayısını arttır").**
Sekmeler iki sıra: Dolabım · Setler · Vitrin · Baş · Yüz · Sırt / Atkı · Saç · Ten ve Göz · Kıyafet · İfade · Duruş; Mağaza Setler'le açılır.
- **Set** `game/sets.ts` `OUTFIT_SETS` (saf veri + mantık, `tests/sets.test.ts`): baş/yüz/sırt parçası + görünüm seçenekleri; `for` verilen set yalnız o yolcuda.
  Fiyat yalnız eksiklerin toplamı (`setStatus`, indirim yok: `closetPrice` dengesi bozulmasın), "Eksikleri Al · N Öğe · X Parça" → onay kutusu (Onayla / Vazgeç) →
  `Game.tsx` `buyBundle(yolcu, kit, wear)` → `planBundleBuy`: ya hepsi ya hiçbiri (para yetmezse, mühür bekleyen parça varsa null), alınanlar olağan anahtarla
  (`ownedKey`, `lookKey`) yazılır: cüzdan ve bulut yeni alan istemez. Alım sonrası "Seti Giy". Denenen kombinde iki ya da daha çok eksik varsa sol sütunda
  "Hepsini Al ve Giy" (aynı yol, `wear: true`) ve altında "Yalnız {parça}". Yeni set: `OUTFIT_SETS` sonuna; her parçası yolcunun dolabında olmalı (test sınar).
- **Alabileceklerin:** başlıkta "N Öğeye Yetiyor" (basınca süzgeç açılır, alınabilir öğesi olan sekmeye geçer), öğe sekmelerinde
  Hepsi / Alabileceklerin · n / Senin süzgeci ve "Ucuzdan ↑" sıralaması; süzgeçte bir şey kalmazsa ne yapılacağını söyleyen boş durum.
- **Dolabım:** Üstündekiler (yuvaya dokun: çıkar; "Kendi Görünümüne Dön"), **Kayıtlı Kombinler** (yolcu başına 3 yuva, `save.outfits[yolcu]`:
  aksesuar + görünüm; Kaydet / Üstüne Yaz / ✕; yalnız her parçası alınmış kombin giyilir, `outfitOwned`), Setlerin (tamamlananlar tek dokunuşla) ve yuva yuva
  dolabındakiler (dokun: giy, giyiliyse çıkar). Hepsi `persist(s => …)`; `outfits` `CLOUD_KEYS`te, `mergeOutfits` (yolcu başına bu cihazın listesi önce:
  boşaltılan yuva geri gelmez), `cleanOutfits` (`cleanIncoming`), `clearProgress` siler.
- **Yeni ürünler:** aksesuar Yüzücü Bonesi, Balıkçı Şapkası, Kervancı Sarığı, Dalış Maskesi, Can Simidi (ortak); Pullu Alın Bandı, Çiçek Yanak Boyası, Güneş Şemsiyesi
  (Uktun); Keçe Külah, Kervan Peçesi, Kervan Feneri (Memo). Saç stili Afro, Uzun Düz, Yüksek At Kuyruğu, Taç Örgü, Kazıma Topuz, Kıvırcık At Kuyruğu, Dağınık Uzun
  (yeni arka saçlar `straight`, `afro`, `hightail`, `crown`: `hairDraw.ts`, döner sahne `backHairMass`/`backTail`); Küt Kesim, Çift Topuz,
  Dalgalı Uzun, Kazıma, Yan Tarama, Kısa Dalgalı artık iki yolcuda (Örgü, İki Yandan Örgü, Yan Örgü Uktun'da; Omuz Saçı Memo'da: Uktun'un kendi saçıyla aynı).
  Altı saç rengi, altı ücretli kıyafet rengi (1 parça), desen Kilim, Baklava Dilimi, Gökkuşağı (`drawPattern`).
- **Vitrin kaymaz:** `dealRefund` geçmiş günlerin vitrinini yeniden hesaplar; sonradan eklenen öğe `since` (ve eskiden tek yolcuya özgüyse `wasFor`) taşır,
  `inVitrin` o günden önce havuza sokmaz. Yeni aksesuar ya da görünüm seçeneği eklerken `since: '<yayın günü>'` ver, `for` kaldırırken `wasFor` ekle.
- Föy: `node scripts/art/looks.cjs out.png sac` artık bekle, koş, yükseliş, düşüş ve portre satırlarını çizer (2700 px geniş).

## Dört yolcu (11 Aralık 2026)

Lina ve Teo (Avrupa Defteri yolcuları; `game/characters.ts`) Mağaza'nın tam yolcusudur. Dolap havuzu `CHARACTERS[id].pool` + `poolOf`
(`accessories.ts`): Lina Uktun'un, Teo Memo'nun yolcuya özgü parça, görünüm ve setlerini görür; sahiplik ve cüzdan yine yolcu başına
(`lina:fiyonk`). Kendi setleri: `opera` (Opera Gecesi, Lina), `tramvay` (Tramvay 28, Teo). Misafir yolcular (12 Aralık 2026): Defne
ve Lale Uktun'un, Ayaz Memo'nun havuzunu görür; setleri `uzuncarsi` (Defne), `yayla` (Ayaz), `atolye` (Lale), sırt yuvası boş kalır
ki kendi eşyaları (tava, kemençe, boya çantası) görünsün. İlk açılış kutlaması `components/NewHero.tsx`,
görüldü bilgisi `save.heroSeen` (buluta gider, birleşir). Yeni yolcu eklerken `tests/heroes.test.ts`'e bak.

## Mağaza gezintisi (19 Aralık 2026, kullanıcı: "menüler daha kolay bulunsun, görsel şölen")

Dört üst kategori (`lib/wardrobe.ts` `SHOP_CATEGORIES`): Öne Çıkan (Setler, Vitrin; 20 Aralık - 6 Ocak arası en üstte Yılbaşı, `isYilbasi(today)`),
Kılık (Baş, Yüz, Sırt, Atkı), Görünüm (Saç, Ten ve Göz, Renkler, İfade, Duruş), Dolabım; altlarında hap şeridi alt sekmeler. Son bakılan sekme oturum içinde
hatırlanır (`Shop.tsx` `lastTab`). Arama kutusu ad TR/EN, Türkçe büyük/küçük ve aksan duyarsız (`foldTr`, `searchCloset`). **Renkler:** Üst Rengi (`oc`) ve
Alt Rengi (`bc`) yan yana, Hazır Kombinler (`COLOR_PRESETS`, ayrı satılmaz, `presetStatus`), Özel Renk (`CUSTOM_COLOR_AXES`: kilit eksen başına bir kez `lookKey(yolcu, eksen, 'ozel')`,
`CUSTOM_COLOR_PRICE`; deneme parasız, kilit `buyBundle` içinde kombinin diğer eksikleriyle tek alımdır: `customLocksNeeded`). Kartlarda rozetler (Mühürlü, Yılbaşı, Yeni = yayın gününden 14 gün,
Set Parçası), önizleme sahnesinde spot ışığı, Yakın/Tam Boy, Karşılaştır yan yana önce-sonra; Yılbaşı sezonunda sahnede hafif kar (`ShopBackdrop festive`, yalnız CSS, hareket azaltmada durgun).
İlk açılışta bir kez 3 adımlık ipucu (`localStorage seksek:shopGuide`). Satın alma sesi mevcut `collect` olayıdır (`Game.tsx` `buyChime`). Ekran turu: `dukkan-*` senaryoları;
Yılbaşı için `NOW=2026-12-23T12:00:00+03:00`.

## Danslar (23 Aralık 2026)

- Görünüm ekseni `dn` (`looks.ts`), hareket `game/dances.ts`: 116 vuruş/dk, 16 vuruşluk döngü. Dans yalnız hedef yazar (kalça, ayak, el); eklemler
  ters kinematikle bulunur ve `Pose.front` ile **önden** çizilir. Yeni dans: `DANCE_IDS` + `choreo` + `MOMENT` + `looks.ts` seçeneği + TR/EN.
- Kol `arm(m, i, açı, uzaklık, dirsek)` ile konur; el omuza `ARM_MIN`den çok yaklaşmaz. Yaklaşınca kol halkaya döner (kullanıcı: "kollar çok
  kötü"). Dirsek dışa bakar, kol yüzün önünden geçmez. Yan değiştiren hamle eski yanın son değerinden karışır, sıfırdan başlamaz.
- Kanıt `tests/dances.test.ts` (sıçrama, ayak kayması, kol katlanması, döngü kapanışı) ve büyük boy film şeridi: Memo ile en az 450 px, bir de arkadan.
- `Move.point` [ön, arka] 0-1: el işaret parmağını uzatır (disko, kayan). `mood` verilmeyen dans vakur durur (robot, zeybek). Seksek gibi yan
  değiştiren adımda yan, iki ayak yerdeyken değişir; tek ayakta değişirse kalça işaret atlar ve test düşer.
- Nerede: Mağaza > Görünüm > Dans, oyunda **dans tuşu** (klavyede M, kolda Select, HUD'da dansçı simgesi), uzun bekleme, bölüm sonu kartı.
  Tuşa her basış `nextDance` ile sıradakine geçer (ilki oyuncunun kendi dansı, sonra `DANCE_IDS` sırası), dansın adı başın üstünde kısaca
  görünür; kıpırdayınca biter. Danstan dansa 0,3 sn karışır (`mixFront`), adım şarkının vuruşuna oturur (`syncBeat`).
- Dans sürerken dans şarkısı çalar (`audio.md`). Oyuncu M'yi başka eyleme atadıysa tuş dansa çalışmaz.
- **Aynı yolcu, aynı saç, aynı toka (27 Aralık 2026, kullanıcı: "karakter ve saçının tokası değişiyor").** Baş hiçbir yönde aynalanmaz; sola ve sağa bakış
  `yawWarp.ts` `aim` ile yüzü başın üstünde kaydırır. Dansta `look`, `headMirror`a bağlanmaz (test: "sola ve sağa bakan baş aynı baştır").
- **İskelet zinciri (aynı gün).** Hareket kalçadan başlar; göğüs, el ve baş `LAGS` kadar geriden gelir. Kalça ağırlık binen bacağa eğilir, omuz ters yöne döner,
  topuk kalkar, diz hiç kilitlenmez. Ortak kemik ölçüleri `game/bones.ts`; ayağın yere değmesi kalça eğimi ve topukla birlikte hesaplanır.
- **Disko ışığı (`game/discoLight.ts`).** Dans tuşuyla ve bölüm sonunda yanar, yürüyünce söner. Işık yanıp sönmez: parlaklık en çok beşte bir oynar.
- Halk oyunları ve kendi adlarımız kullanılır (zeybek, halay, kaşık); başka oyunun adı ya da birebir hareketi yazılmaz.
- Arkadan bakış: saç ense hizasında yuvarlak biter (sivri uç ve pembe toka yüzdeki sakal ve ağız gibi okunuyordu), sırt eşyası `REACH` ile ortalanır.
  Denetim: `node scripts/art/motion.cjs <png> --ne=arka` ve `--ne=set` (her set: yan, üç çeyrek, ön, arka, koşu, zıplama, dash, dans).
- Set seçilince sağ sütun kaymaz: eylem satırı, fiyat satırı ve set parçaları yerini her durumda korur; koşullu satır ekleme.
