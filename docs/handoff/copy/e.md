# e kümesi · yapısal konular (yalnız metin değişikliğiyle çözülmeyen)

Onaylananlar: `e.onay.json` (320 kayıt; sırayla uygulama provası temiz). Bazı kayıtlar kod parçası taşır (`title: '…'`, `nickname: '…'`, `name: 'Hakkari',` satır sonuyla), tırnakları bilerek düzdür.

## 1. Birlikte uygulanacak takımlar (e.onay.json içinde)
- **aydin, Efes yerine Aydın’ın kendi kentleri:** Efes, Celsus Kütüphanesi, Büyük Tiyatro ve Artemis Tapınağı İzmir’in Selçuk ilçesinde; oyunun İzmir sayfası da böyle diyor. Takım: alt başlık, tanıtım, üç bilgi sayfası (başlık + metin), üç tabela, Sabiha Hanım, Efe Necati, hikâye cevabı, özellik satırı, bayrak cümlesi. Harita değişmez.
  - Listede olmayanlar: `game/art.ts` ~6485-6543 (Celsus ve Büyük Tiyatro siluetleri; iki katlı cephe Sebasteion yerine şimdilik durabilir, asıl cephe üç katlıydı), `game/render.ts` ~5899 (leylekli tek sütun Selçuk’undur), `game/terrainDraw.ts:173` ve `game/cities/aydin.ts` yorumları, `README.md:207`, `lib/releaseNotes.ts:72`, `lib/ui.en.ts:2016`.
- **hakkari, “Hakkâri” yazımı:** `name` alanı dahil hepsi listede. Aynı anda elle: `lib/ui.en.ts:103`, `lib/releaseNotes.ts:20`, `scripts/provinces.ts:44`, `tests/sim.test.ts:266`. Kimlik `hakkari` değişmez.
- **artvin, boğanın adı:** Karabaş yerine Yağız (kart + hikâye sorusu). İngilizce boss adı `The Kafkasör Bull` (`boss.ts:102`); `docs/` ve çizim yorumları elle.
- **kahramanmaras, Mount Ahır:** yedi yer birlikte.
- **afyon, “Bizi dikizleme!”:** `render.ts:13866` listede; `lib/releaseNotes.ts:58` ile onun anahtarı `lib/ui.en.ts:631` birlikte değişmeli.
- **kastamonu, etli ekmek:** metinler listede. Bir metrelik ekmek çizimi (`render.ts` ~2841-2858) yarım aya dönmeli.
- **bitlis, Ahlat:** tabela, usta ve özellik satırı taş atölyesine döndü. `render.ts:5853` süsü ve zemin mezar taşı gibi görünüyorsa yontulmamış blok çizilmeli; mezar taşları arkada, basılmaz kalmalı.

## 2. Tunceli: kutsal keçi ve kutsal gözeler (kritik)
- Boss “Munzur Dağ Keçisi”: yaban keçisi yörede kutsaldır (“Hızır’ın davarı”); çocuk onun üstüne basıyor. Öneri: “Munzur Vaşağı” ya da cansız bir bekçi (kopan buz, yuvarlanan kaya). Yerler: `boss.ts:129`, `bossLines.ts:120`, `bossDraw.ts`, boss sesi, final tabelası, Sıtkı Usta’nın hikâyesi.
- Meydan yolunda kutsal gözelere dalıp ışınlanılıyor (`finales/tunceli.ts` tabelaları, Zelha Nine, `features.ts:60` son bölümü, `flagMoments.ts:350`). Gözelerde yüzme yasak. Mekanik kalabilir; yer “kanyonun su kuyuları” ya da “yer altı ırmağının ağızları” diye anlatılmalı.

## 3. Adıyaman: tütün yetiştiren nine (orta)
Hikâye anahtarı `Tütüncü Sevda Nine` değişeceği için liste dışı: `levels.ts`, `stories/book2d.ts`, `stories/keys.ts` (`npx tsx scripts/story-keys.ts`) ve kayıtlı ilerleme birlikte ele alınmalı (eski adı yeniye çevir). Çizim: `art.ts` ~7153, 7326, 7344 (tütün dizileri). Okurun metinleri `e2.json` 25-33’te. Uygulanırsa iki düzeltme:
- Besni üzümü ağustosun ikinci haftasından başlar ve taneleri ayrılıp serilir: “Sabah serinde keser, tanelerini ayırır, güneşe sereriz. Büzülüp altın gibi olunca olmuştur.” / “We cut them in the cool of the morning, pick off the grapes and spread them in the sun. When they wrinkle and turn golden they are ready.”
- “güz akşamları” yerine “yaz sonu akşamları” / “late summer evenings”.

## 4. Kastamonu: Hasırcı Nurhan Teyze (düşük)
“Hasırcılar Çarşısı” kaynaklarda bulunamadı; çarşı adı metinden çıktı, kişi “hasır da sepet de” örüyor. Adın “Sepetçi” olması hikâye anahtarını değiştirir. İstenirse `e2.json` 19-21 birlikte uygulanır. `render.ts:6032` yorumu eski çarşı adını taşır.

## 5. Türü yanlış canlılar
- **zonguldak:** Kapuz’da pirana var; metin “dişli balık” oldu. `enemySpecies` (`art.ts` ~19846) Zonguldak için lüfer döndürmeli, çizim ve albüm adı eklenmeli. Köpekbalığı Esoli’nin Gökgöl’ün tatlı su mağarasında dolaşması da tutarsız: yalnız denizde kalsın.
- **karabuk:** Bulak Mencilis mağara gölünde pirana (`cities/karabuk.ts`, `U`). Mağaraya uyan bir engel ya da başka tür.

## 6. Yinelenen kişi adları (kural: oyun genelinde tekrar etmez)
Defne (Denizli, Çorum) · Cemal (Denizli, İstanbul, Trabzon) · Rıfat (Tokat, İzmir) · Ali (Tokat, Konya, Malatya) · Nesrin (Giresun, İzmir) · Şükran (Giresun, Kütahya) · Mustafa (Giresun, Hatay). Hikâyesi olanın adı kayıt anahtarıdır; yalnız finalde olanlar (Giresun Şükran) kolayca değişir. Bolu’daki Şükrü listede Mithat oldu.

## 7. Oyun genelinde kalıplar
- Hikâye Gezisi’nde “Bu işi kimden öğrendin?” sorusu 38 dosyada aynı: ustanın işine özgü soru yazılmalı.
- “… derin, düşüş uzun” düşme sözü sekizden çok şehirde; bu kümede Hakkâri, Aksaray, Tunceli, Erzincan değişti.
- “Kırk yıldır” elliyi aşkın yerde.
- “yeraltı” yazımı: bu kümeninkiler ve Kırklareli düzeldi. Kalanlar: `levels.ts` 4188, 4195, 4620, 4778, 5224, 5238, 5252, 6019, 6021, 6358, 7450, 7459, 7473; `features.ts` 85, 159, 166; `boss.ts:154`; `finales/roma.ts:12`; `flagMoments.ts:966`. Özel adlar (Derinkuyu Yeraltı Şehri, `Yeraltı Rehberi Elif` anahtarı) kalsın.
