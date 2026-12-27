# d kümesi · yapısal konular (yalnız metin değişikliğiyle çözülmeyen)

Onaylananlar: `d.onay.json` (221 kayıt; kopyada sırayla uygulandı, `check-text` farkı yok, `checkText`, `story`, `books` testleri geçti). Beş kayıt kod parçası taşır (`title: '…'`, `nickname: '…'` satır sonuyla, londra ve amsterdam dizileri); düz tırnakları bilerek öyledir.

## 1. Kullanıcı kararı gerekir (kritik)
- **igdir, “Şehitler Anıtı”:** beş kılıçlı yapı Iğdır Soykırım Anıt-Müzesi’dir; tarih tartışmasının ortasında ve öldürülen insanların anıtı. Kılıçları arasında sekilip kaidesinden hatıra toplanıyor. Öneri: 2. parça Tuzluca Tuz Mağaraları’na taşınsın (iki baca oraya oturur). Yerler: alt başlık, tanıtım, Gezgin’in notu, tabela, Ulvi, `features.ts`, `cities/igdir.ts`, `render.ts` igdir simgesi. Hazır alt başlık: “Tuz Mağaraları, Aras Kıyısı, Pamuk Tarlaları ve Ağrı Dağı” / “The Salt Caves, the Aras Bank, the Cotton Fields and Mount Ağrı”. Ayrıntı `d2.json` 60.
- **sirnak, boss “Cudi Gemisi”:** Nuh’un gemisi kutsal sayılır; oyuncu üstüne basıp yeniyor, gemi şaka yapıyor. Öneri: boss, Dicle’den kopmuş bir kelek olsun (hamleler aynı); gemi yalnız çobanın anlatımında kalsın. Yerler: `boss.ts`, `bossLines.ts`, `bossDraw.ts`, final tabelası. Ayrıntı `d2.json` 0.

## 2. Birlikte uygulanması gereken takımlar (d.onay.json içinde)
- **kirikkale** ve **mus** köprüleri: ikisi de bugün onarılmış ve ayakta; “yıkık” yerine “onarımdaki” (kart, tabela, kişi, not, hikâye, özellik).
- **usak** Clandras (tek kemerli ve ayakta) ile **sakarya** Beşköprü: köprüyü boss kırdı.
- **mus** lale: koruma altında olduğundan kurutulmuş lale yerine düşmüş yaprak ve yün lale (not, tanıtım, Kilimci).
- **budapeste** Macarca yer adları → Türkçe; **londra** Kale → Kule; **prag** Karl Köprüsü; **berlin** Fernsehturm’un; **bilecik** türbe çatısı → taş konağın damı; **kilis** Cuma Camii → Tekke Camii; **cankiri** pembe tuz ve başağa.
- **batman ile e kümesi çakışır:** e’nin üç kaydı (“Turkey’s first commercial oil was struck”, “Turkey’s first oil was found on this mountain”, “it was Turkey’s first commercial oil”) d’nin daha uzun kayıtlarının içinde. d uygulanmalı, e’nin bu üçü atlanmalı; d “Türkiye” yazımını zaten içerir.

## 3. Hikâye anahtarı olan kişi adları (kayıtlı ilerlemeyi etkiler)
`levels.ts`, `content.en.ts`, `stories/<id>.ts`, `stories/keys.ts` ve eski adın yenisine çevrilmesi birlikte yapılmalı.
- **cankiri** “Yaren Başı Cumali” → “Başağa Cumali” / “Cumali the Başağa” (orta). Metinler başağaya döndü; ad değişene dek “yaren başı” anlaşılır kalır.
- **sakarya** “Köprü Başında Afife Teyze” → “Köprü Bekçisi Afife Teyze” / “Auntie Afife the Bridge Keeper” (düşük).

## 4. Çizim ve harita
- **cankiri:** metindeki pembe tuz kalktı (yöre tuzu beyaz, saydam, gri). `render.ts` tezgâh ve vagon, `bossFx.ts:99` pembemsi tonu beyaza çekilmeli.
- **kilis:** kaplama ve harita yorumlarında “Cuma Camii” (`cities/kilis.ts:6-8`, `art.ts` ~14139). Yol caminin damından geçiyor; cami 2023 depreminde hasar gördü. Dam, hanın ya da konağın damı gibi çizilirse daha iyi.
- **kirsehir:** hatıranın durduğu saçak metinde artık dükkânın; `cities/kirsehir.ts` süsü türbe gibi görünüyorsa dükkâna dönmeli.
- **bilecik:** hatıra ve yürüyüş türbenin değil konağın damında olmalı; harita yorumu ve ekran bakılmalı.
- **siirt** (Veysel Karani yolunda “türbe tepesi”) ile **manisa** (Sultan Camii kubbesinde hatıra) aynı sınıf: ekranda türbeye ya da camiye basılıyor mu bakılmalı.
- **paris:** Montmartre’daki tahta raylı vagon gibi çizilirse metinle tam oturur.
- **karaman:** Divle peyniri tuluma basılır; hatıra teker biçiminde çiziliyorsa tulum olmalı.

## 5. Kültür: hatıra seçimi
- **prag, trdelník:** kökü Skalica (Slovakya), Prag’da 2000’lerden sonra turist tatlısı oldu; ayrıca budapeste’nin kürtősü ile aynı görünür. Bilgi sayfası düzeltildi, hatıranın kendisi větrník ya da koláč olabilir (harita, çizim, Kürtős ile ayrışma).

## 6. Doğrulanamayan
- **yalova:** Karaca Arboretumu’nda “dev sekoya” için kaynak bulunamadı (`d2.json` 26). Metin olduğu gibi kaldı; doğrulanmazsa “en uzun çam” yazılmalı (levels, content.en, features, flagMoments, stories birlikte).

## 7. Oyun geneli, hepsi birden değişmeli
- **“The Wanderer wrote” → “The Traveller wrote”:** `content.en.ts` içinde 42 not ve yaklaşık 10 başka yer; `lib/ui.en.ts` “The Traveller’s Note” diyor. Yalnız bu kümenin 9 şehri değişse tutarsızlık artar; tek seferde bul-değiştir. “Kemal the Wanderer” ayrı bir ad, ona dokunulmaz.
- **“X Usta’nın sözü”** doğrudur; amsterdam’daki adsız “Usta’nın sözü” “Ustanın sözü” oldu.
- **“zıpla + dash ile aş / zıpla ve dash’le aş”:** Türkçede fiil adın yerine geçiyor. levels.ts’te atina, paris, amsterdam, barselona, venedik, meksiko, buenosaires, cusco, sanfrancisco, pekin, semerkant, jaipur gibi 20’den çok tabelada var. Tek kalıp önerilir: “üstünden zıpla, havada dash at”.
- **“Bir … ye/iç, yeniden dene”** düşüş sözü yaklaşık 21 şehirde aynı kalıp; prag, lizbon ve amsterdam değişti, kalanlar tek tek yazılmalı.
