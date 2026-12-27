# Ses ve geri bildirim: Tur 1 denetimi

Sürüm: `/home/user/sek-sek-tur`, commit d520d68 (canlının aynısı). Kopya değişmedi (`git status` boş). Üretim derlemesi: http://localhost:3200.
Tarih: 24 Aralık 2026. Makine yükü ölçümler boyunca 29-55 (4 çekirdek): süreler "yük altında"dır, bulgular süreye değil sayıya ve orana dayanır.

**Puan: 6,5 / 10**

## 1. Bir bakışta

Güçlü yan: karışım temiz ve sakin. Müzik −17,8 LUFS, tepe −5,3 dB, kısa süreli aralık −20,3 ile −15,8 arası; belgedeki −18 LUFS hedefi tutuyor.
Ödül ve vuruş sesleri müziğin üstünde, hareket sesleri altında. 127 olaydan (alt türler dahil) yalnız `respawn` sessiz. Denetlenen uyarıların hepsinin
ekranda karşılığı var (çizim kodu okunarak), oyun sessizken de okunuyor. Efekt ve müzik ayrı kapanıyor ve sayfa yenilenince ayar korunuyor.

Zayıf yan, önem sırasıyla:
1. iPhone'da ses bir kez kesilirse (AirPods çıkarma, "devam et" demeden biten arama) oyun içinde hiçbir hareket onu geri getirmiyor.
2. Safari'de oyuna boş bir yere dokunarak başlayan oyuncu sessiz kalabiliyor; "Müzik Açık" düğmesi de ilk basışta müziği kapatıyor.
3. Boss'un ağır vuruşları kulaklıkta güçlü, telefon hoparlörü modelinde müziğin 13-34 dB altında.
4. Ritim blokları olan 70 şehirde "tık" sesi bütün şehirde her 1,6 sn'de çalıyor; Kanazawa koşusunda tıkların %95'i yakında blok yokken.
5. Doğa sesi müziğin 21-40 LU altında (belge ~15 dB der), altı yatağın tayfı neredeyse aynı: şehirler sesten ayrışmıyor.
6. 40 şehirde hatıra çanı müziğin tonunda olmayan nota çalıyor.

## 2. Ne ölçüldü, ne ölçülmedi

- **Gerçek sesler:** canlı derlemedeki `Sound` sınıfı çevrimdışı bağlamda çalıştırıldı ve dosyaya döküldü (`betik/ses-dok.cjs`, `wav/*.f32`): 146 efekt,
  8 doğa yatağı, 60 sn müzik, 24 sn boss katmanı.
- **Telefon hoparlörü bir modeldir**, ölçülmüş iPhone değildir: 200 Hz/12 dB, 300 Hz/12 dB ve 300 Hz/18 dB eğimli üç yüksek geçiren süzgeç.
- **iOS davranışı cihazda denenmedi.** İki dayanağı var: WebKit ana dalının kaynağı (`webkit/`) ve o kuralları uygulayan sahte ses bağlamı. Kurallar hem
  oyunun kendi `Sound` sınıfına (`betik/ios-*.ts`) hem canlı derlemeye (`betik/dokun.cjs`, `kesinti.cjs`, `muzik-dugme.cjs`, `muzik-dugme2.cjs`) uygulandı. Bu makinede WebKit motoru yok.
- **Kulakla dinleme yapılmadı.** Ton ve pompalama bulguları nota ve kazanç hesabıdır.
- `ios-durum.txt` A1-A4 satırları ilk modelin hatasıdır (jest zamanlayıcıyla çakışmış); yerine `ios-dokunus.txt` ve `kesinti.txt` geçerlidir.

## 3. iOS ses kuralları, tek tek

| Durum | WebKit'in yaptığı (kaynak) | Oyunda bugün | Nasıl görüldü |
|---|---|---|---|
| Safari, ilk dokunuş ana düğmeye | `click` jest sayılır | açılıyor | canlı derleme, `dokun.txt` |
| Safari, ilk dokunuş boş yere | dokunuşun `pointerdown`'ı jest sayılmaz, `pointerup`/`touchend`/`click` sayılır | `unlock()` yalnız `pointerdown`'da ve bir kez (`Game.tsx:1101-1103`): `resume()` reddediliyor. Parmak, tampon görevleri bitmeden kalkarsa açılıyor, sonra kalkarsa susuyor | canlı derleme, `kesinti.txt`; model, `ios-dokunus.txt` |
| Sonraki boş dokunuşlar | | dinleyici kalmadı; üç dokunuş da sessiz. `ui()` çalan bir düğme (Ayarlar, Defter) açıyor | `kesinti.txt`, `muzik-dugme.txt` |
| Arama, Siri, alarm; sistem "devam et" diyor | durum kendiliğinden `running` olur | açılıyor | model, `ios-durum.txt` B1 |
| Aynısı, sistem "devam et" demiyor | `mayResumePlayback(false)` → `suspended` (`AudioContext.cpp:741-749`) | **susuyor**: 8 zıplama/dash, Mola ve Devam Et açmıyor | canlı derleme, `kesinti.txt` bölüm 2; model B2 |
| AirPods ya da kulaklık çıkarıldı | `OldDeviceUnavailable` → `pauseSession()` → `suspendPlayback()` → `suspended` (`MediaSessionHelperIOS.mm:603`, `MediaSessionManagerIOS.mm:189-200`, `AudioContext.cpp:836-850`) | **susuyor**, aynı yol | kaynak okundu; model, `ios-duzeltme.txt` |
| Görüşme sürerken oyuna dönüş | bağlam `interrupted`; görüşme bitince karar yine sistemin bayrağında | bayrak yoksa susuyor | model C1 |
| `interrupted`'da takılı kalma (WebKit 273511, kullanıcı bildirimi) | kesinti sonu hiç gelmez | `unlock()` yalnız `suspended`'a bakıyor: iki basış da işe yaramıyor, yalnız arka plana gidip dönmek açıyor | model D1 |
| Arka plana gidip dönme | sayfa kendisi durdurur ve açar | açılıyor | canlı derleme ve model E1 |
| Dönüşte durum `running` ama ses saati donuk (WebKit 263627, açık hata) | `suspend()` + `resume()` bazen düzeltir | denetlenmiyor: sessiz kalıyor | model, `ios-duzeltme.txt` |
| Sessiz anahtarı | `audioSession.type = 'ambient'`: sessizde susar, başka uygulamanın müziğini kesmez (`audio.ts:180-182`) | tasarım gereği | cihaz gerekir |
| iOS uygulaması (Capacitor) | jest gerekmez (`CAPBridgeViewController.swift:125`) | bağlam yine ilk dokunuşta kuruluyor: açılış sessiz | kod |

**Sesin sonsuza dek sustuğu yol:** AirPods çıkarma ve bayraksız kesinti. Ses, yeni bir koşu başlatılana (24 `unlock()` çağrısının hemen hepsi koşu başlatan düğmelerde),
Mola'daki ses anahtarına basılana ya da oyun arka plana gidip dönene dek kapalı.
Mola'daki "Baştan Başla" ve "Checkpoint" de `unlock()` çağırmıyor (`Game.tsx:1956-1965`, `1352-1357`; kodda, denenmedi). Susarken başlatılan kaynaklar birikiyor (canlı sayfada 10, modelde 12) ve ses açılınca birlikte çalıyor.

**Düzeltmenin ön denemesi** (`betik/ios-duzeltme.ts`; depo değişmedi, `Sound` alt sınıfla yamalandı): altı durumun altısı da açılıyor, biriken kaynak 0, takılma sonrası geç nota 50 → 0.

## 4. Düzey, tepe ve efekt-müzik dengesi

Kanıt: `efektler.txt` (146 efekt), `muzik.txt`, `hoparlor.txt`. Sayılar, efektin en yüksek 100 ms'sinin müziğin ortancasına farkıdır (dB).

| Efekt | Kulaklık | 200 Hz/12 dB | 300 Hz/12 dB | 300 Hz/18 dB | Orta gövde eklenince (300/12) |
|---|---|---|---|---|---|
| iniş | −11,6 | −17,1 | −21,0 | −23,6 | −18,9 |
| boss inişi (bossSlam) | −3,1 | −14,5 | −19,6 | −24,8 | −10,5 |
| boss öfkesi (bossRage) | −1,6 | −16,0 | −21,8 | −30,5 | −10,0 |
| yer sarsıntısı (quake) | −0,5 | −17,5 | −23,5 | −33,9 | −10,4 |
| ezme (crush) | 0,1 | −17,7 | −23,1 | −28,5 | −10,3 |
| öfke evresi (fury) | 0,2 | −12,9 | −18,1 | −23,9 | −10,4 |
| atılma (lunge) | −4,7 | −10,8 | −14,6 | −17,1 | −11,6 |
| hırlama (growl) | −4,8 | −15,5 | −19,4 | −21,8 | −12,9 |
| zıplama | −9,3 | −8,8 | −9,4 | −9,2 | değişmez |
| hatıra | 3,6 | 4,5 | 5,3 | 5,2 | değişmez |
| boss'a vuruş | 2,7 | 3,7 | 4,5 | 4,3 | değişmez |

- Kök neden: boss sesleri 48-82 Hz sinüs (`audio.ts:1018-1085`), hırlama 95 Hz, iniş 140 Hz. `tone()` tam bu amaçla ikinci harmoniği ekliyor (`audio.ts:457-471`) ama 96-164 Hz de küçük hoparlörün altında.
- Boss müziği katmanı kulaklıkta +1,7 LU, telefon modelinde +0,3 LU: dövüşün yoğunlaştığı telefonda duyulmuyor.
- Orta gövde denemesi (`betik/beden2.py`, `beden2.txt`): 430 → 260 Hz kayan iki sinüs ve 350-900 Hz yumuşak gürültü, 0,05-0,14 sn sönüm. Kulaklıkta en çok +0,6 dB,
  tepede en çok +1,3 dB. Hazır bir dalga biçimleyiciyle bütün efekt yolunu beslemek (`beden.py`) yalnız 2-5 dB kazandırıyor, yetmiyor.

**Müzik her adımda eğiliyor** (`tekrar.txt`, `pompa.txt`; Nevşehir, Kırklareli, Oaxaca, Kanazawa çözücü yolları, 446 sn, düşman ve boss kapalı): müzik dakikada 66 kez ~3 dB iniyor,
sürenin %60'ında kısık. Eğen efektler: iniş %39, dash %17, ritim tıkı %13, zıplama %6. Yalnız önemli olaylar eğseydi dakikada 8 kez, %15.

**Tekrar:** dakikada iniş 46, zıplama 44, ritim tıkı 24, dash 23, duvar sekmesi 18. Aynı efekt 60 ms içinde yinelenmiyor ve ±%2,5 perde oynuyor; iniş ve zıplama çok kısık,
yorucu değil. İniş sesi her zeminde aynı; ayak sesi yok.

**Ritim tıkı** (`ritim.txt`, `ritim-kosu.txt`): 70 şehirde ritim karosu var; sütunların ortanca %89'u en yakın karodan 14 karodan uzak. Oaxaca koşusunda 97 tıkın 75'i, Kanazawa'da 81 tıkın 77'si
yakında ritim karosu yokken çaldı. `updateRhythm` yakınlığa bakmıyor (`sim.ts:3617`); dişli, vals ve donma bakıyor (`sim.ts:2722`, `2729`, `3633`).

**Geç notalar:** ana iş parçacığı 0,5 sn takılırsa 13, 1 sn'de 17, 2 sn'de 50 kaynak aynı anda başlıyor (`ios-durum.txt` F). Oyunda bu uzunlukta takılma olup olmadığı ölçülmedi.

## 5. Tona uyum

Beste her yerde Re minör + Do# (`tests/music.test.ts` `D_HICAZ`). Efektler şehrin kendi kökünden çalıyor (`audio.ts:541-544`).
Kanıt: `uyum.txt`, `makam-duzelt.txt`.

- Hatıra çanında en az bir yabancı nota: 40 şehir. İki nota da yabancı: 12 şehir: Nevşehir, Şanlıurfa, Erzurum, Bitlis, Mersin, Venedik, Krakov (kök Si); Isparta, Sakarya, Batman, Bilecik, Muş (kök Sol#).
- Biri yabancı olan 28 şehir: Karabük, Aydın, Bingöl, Kahramanmaraş, Bolu, Aksaray, Hakkari, Niğde, Iğdır, Şırnak, Barselona, Sevilla, Bergen, Cenevre, New York, Toronto, La Paz, Semerkant, Hanoi, İsfahan, Taipei, Manila, Kanazawa, Tiflis, Erzincan, Los Angeles, Singapur, Houston.
- Bayrak arpejinde en az bir yabancı nota: 73 şehir.
- Ön hesap: kök kalır, çalınan nota bestenin en yakın perdesine oturursa yabancı nota 0 şehir; ortalama kayma 0,24, en çok 1 yarım ses; 106 ayrı diziden 72'si ayrı kalır. 2 şehirde iki basamak aynı perdeye düşer, orada bir üst perde seçilmeli.
- "Yarım ses çakışma" yüzdesi kanıt değildir: Re ve La kökünde de yüksek çıkıyor, ayırt etmiyor.

## 6. Şehirlerin ses kimliği

Kimlik üç parçadan oluşur: hava (doğa yatağı), kök ve dizi. Beste bilinçli olarak tektir, bulgu değildir.

- 166 şehir, 7 yatak: yaprak 40, çiçek 36, toz 35, martı 30, kar 14, yağmur 10, fırtına 1 (Bayburt). 53 dizi, 13 kök, 140 ayrı kimlik.
- **Bire bir aynı 21 küme, 47 şehir** (liste aşağıda). Art arda gelen tek aynı çift: Bursa → Eskişehir. 162 ardışık çiftin 28'i aynı yatağı paylaşıyor; en uzun zincir 4 (Gaziantep, Şanlıurfa, Diyarbakır, Mardin).

| Yatak | Müziğin altında (LU) | Telefon modelinde (LU) |
|---|---|---|
| yağmur | 21,0 | 19,9 |
| fırtına | 26,4 | 28,7 |
| kar | 30,8 | 33,1 |
| toz | 33,7 | 35,4 |
| martı | 34,8 | 35,7 |
| yaprak | 35,4 | 36,4 |
| menü | 39,8 | 41,5 |
| çiçek | 40,5 | 41,3 |

- Yağmur dışındaki altı şehir yatağının 1/3 oktav tayfı birbirinden 0-3,0 dB farklı; kar ile fırtınanın tayfı aynı, yalnız düzeyi farklı (`yatak.txt`).
- Duyulan tek ayrım kuş ve cırcır: müziğin 2-5 kHz bandına göre −3,8 ile +0,5 dB. "Martı" yatağında martı sesi yok, genel cıvıltı var (`ambience.ts`).

## 7. Olay tablosu: ses, çizim, titreşim

Tam tablo: `olaylar.tsv` (127 satır), özet: `olaylar.txt`.

- Sesi olmayan: `respawn`. Co-op'un ip ışınlanması da `sfx('respawn')` çağırıyor (`Coop.tsx:691`), o da sessiz. (`rescue` ve `ping` Co-op'ta başka sese bağlanıyor.)
- Titreşimi olan 16 olay: dash, ölüm, nefes, boğulma, bayrak, hatıra, düşmana basış, bitiş, çığlık, pul, nazar, kapı, boss uyanışı, boss'a vuruş, boss öfkesi, boss yenildi.
- Titreşimi olmayan önemli olaylar: boss inişi, yer sarsıntısı, ezme, öfke evresi, anahtar, sandık, yayla fırlama, spor sınavı.
- `quake` anında: telefonda ses kayıp, sarsıntı kapalı, parçacık yok, titreşim yok. Geriye yerden çıkan dikenler kalıyor (`bossFx.ts:991`); işaret evresi (çatlak çizgisi) görünür.
- Sessizken okunurluk: uçuş halkası, ritim bloklarının yanıp sönmesi, köprü ışığı, dişli, vals, merdiven, uçurtma, tahterevalli, terazi, zaman halkası, nefes bacaları, donma, gelgit, ok kulesi, boss işaretleri. Çizim kodu okunarak denetlendi.
  Füniküler zili, bambu gıcırtısı, batma, tekne ve tramvayın görsel karşılığı denetlenmedi.

## 8. Sarsıntı, parlama, parçacık ve "hareketi azalt"

Kanıt: `geri-olay.txt` (canlı derleme, iki kip), `sarsinti.txt` (çizilen kadraj ile kamera farkı), `sarsinti-doz.txt` (hesap).

- **Sarsıntı varsayılan kapalı** ve "hareketi azalt"ta kodda her zaman 0 (`render.ts:1764-1765`).
- **Ayar açılınca da neredeyse yok:** en güçlü olayda (ölüm, boss yenildi) iPhone'da en çok 0,88 CSS pikseli, yarım pikseli aşan süre 33-42 ms. Boss inişi 0,30, boss'a vuruş 0,39 piksel. Kök neden: `shakeOffset` 3'ün altındaki genliği karesiyle küçültüyor
  ("büyükler aynı güçte kalır" diye), ama değer oraya 0,35 ile çarpılıp geliyor: 6 × 0,35 = 2,1, yani en büyük olay bile "küçük" sayılıyor (`camera.ts:31, 261-263`).
  Aynı yüzden "Hafif" seçeneği Normal'in yarısı değil dörtte biri (0,22 piksel). Eşik ham genliğe uygulansaydı (hesap, `sarsinti-duzelt.txt`): ölüm 0,88 → 1,53, boss inişi 0,30 → 0,89 piksel, Hafif 0,76.
- **Co-op, Yan Yana Yarış ve Hızlı Deneme ayarı okumuyor:** çizici `shakeScale = 1` ile doğuyor (`render.ts:281`), kayıttan yalnız `Game.tsx:3048` ayarlıyor. Co-op'ta ölçüldü: ayar kapalıyken `shakeScale=1`. Bugün görünmüyor çünkü sarsıntı zaten görünmez; güç düzeltilirse orada birden belirir.
- **Parlama:** tek renk örtü en çok %4, her olayda. Uygun.
- **Parçacık:** zıplama 0, iniş 10, hatıra 18, ölüm 34, bayrak 34, nazar 40, pul 46, spor 52, boss yenildi 74; hepsi aynı anda 172. Doz ölçülü. "Hareketi azalt"ta yalnız bayrak 34 → 8 düşüyor ve halkalar kalkıyor; öbürleri aynı.
- **Terazi uyarısı** "hareketi azalt"ta kalkıyor (`render.ts:10152`), geriye çok kısık gıcırtı kalıyor (−20,1 dB). Terazi 8 şehirde: Zürih, Valensiya, La Paz, Manila, Siem Reap, Kanazawa, Dunhuang, Tiflis. Kodda görüldü, denenmedi.
- `still` açılışta bir kez okunuyor (`render.ts:333`): ayar oyun açıkken değişirse yeniden başlatana dek işlemiyor.

## 9. Menüler ve sessize alma

- Altı ekranda 68 düğmeye basıldı (`dugme.txt`): 54'ü sessiz, 14'ü sesli. "Geri" 41 basışın 41'inde sessiz. Defter 0/14, Skorlar 0/7, Mağaza 0/5, Ayarlar 1/14, Modlar 6/14, Başlık 7/14. Aynı ekranda bir düğme ses veriyor, yanındaki vermiyor.
  Gerçek dokunuşla da denendi (`geri-menu.txt`): Modlar, Mağaza ve Ayarlar'ın "Geri"si ile iki ses anahtarı sessiz.
- Kök neden: tıkırtı her düğmede elle çağrılıyor (`Game.tsx:1479` `ui()`, dosyada 82 satır); alt ekran bileşenleri bu işlevi hiç almıyor.
- Efekt ve müzik anahtarı çalışıyor, sayfa yenilenince korunuyor (`geri-menu.txt`; `ayarlar.png`).
- İlk boş dokunuştan sonra düğme "Müzik Açık" yazarken ses kapalı. Bu düğmeye basmak bağlamı açıyor ama müziği **kapatıyor**; ikinci basışta müzik geliyor (canlı derleme, `muzik-dugme2.txt`).

## 10. Co-op, Yarış, Hızlı Deneme

- Co-op Boss Kapışması canlı derlemede oynatıldı (`coop-ses.txt`): boss uykudan saldırı işaretine geçti, `Sound.intense` kapalı kaldı; "Birlikte Mola" açıkken müzik kısılmadı; vuruş ve yenilgi olaylarında titreşim çağrısı 0.
  Aynı ölçü tek kişilikte doğru çalışıyor (`mola-ses.txt`: boss uyanınca `intense` açık, titreşim 1, Mola'da müzik kısık).
- Yan Yana Yarış kodda aynı (`Race.tsx`), denenmedi. Hızlı Deneme'de hiç ses yok (`EditorPlay.tsx`), kodda.

## 11. Ölçüm araçları

- `scripts/audio-render.cjs` yük altında iki kez çöktü (`TypeError … 'sound'`, satır 63). Muhtemel neden: `window.__mk` beklenmeden 800 ms sonra kullanılıyor.
- `scripts/audio-render-analysis.py:140` yalnız harften oluşan adları tanıyor: klipte 117 efekt var, araç 101'ini görüyor; 64. addan (`guardFlip:a`) sonra 38 satır yanlış efekte yazılıyor, 16'sı hiç yazılmıyor. `bossRage` ve bütün `bossFx:*` sesleri klipte yok (`tablo.txt`).

## 12. Gerçek iPhone'da denenecekler

1. Safari'de başlıkta boş bir yere ilk dokunuş, sonra Şehir Seç şeridi, sonra Devam Et: müzik hangisinde başlıyor?
2. Oyun ortasında AirPods'u çıkar (ve kablolu kulaklığı çek), 10 sn oyna, Mola, Devam Et: ses geri geliyor mu?
3. Oyun ortasında arama: reddet; aç ve bitir; görüşme sürerken oyuna dön. Aynısı Siri ve alarmla.
4. Ekranı kilitleyip 5 dakikadan uzun bekle, dön: müzik yürüyor mu (WebKit 263627)?
5. Sessiz anahtarı açıkken ve kapalıyken; başka uygulamada müzik çalarken oyuna gir.
6. Hoparlörde boss inişi, yer sarsıntısı, hırlama ve sert iniş duyuluyor mu? AirPods ile karşılaştır.
7. Hoparlörde ve AirPods'ta doğa sesi seçiliyor mu (Çanakkale ile Konya)?
8. Kanazawa ya da Oaxaca'da ritim tıkı hoparlörde rahatsız ediyor mu?
9. Uygulamada titreşimin gücü ve sıklığı: her zıplama ve dash basışındaki kısa tık yorucu mu?

## 13. Akılda kalsın (ana oturum saklamaya değer bulursa)

- Playwright'ın `page.evaluate` çağrısı Chromium'da ~5 sn kullanıcı jesti sayılıyor: ses kilidi denerken son `evaluate`'ten sonra en az 7 sn bekle (bu denetimde öğrenildi, `betik/dokun.cjs`).
- Menü adımlarında `seksek:modeIntro` yazılsa da "Nasıl Oynanır" kartı çıkabiliyor; betik kartı görünce başlat düğmesine basmalı (`betik/sarsinti.cjs`).
- Hafıza notu açılmadı; raporda hafızadan gelen bilgi yok.

## 14. Bulgu listesi

Ayrıntı, kök neden ve düzeltme yapılandırılmış özettedir; burada yalnız kimlik ve kanıtın yeri var. Hiçbiri fiziği değiştirmez, hiçbiri kritik değil.

| Kimlik | Önem | Bulgu | Kanıt |
|---|---|---|---|
| ses-1 | orta | Kulaklık çıkınca ya da bayraksız kesintiden sonra ses oyun içinde geri gelmiyor | bölüm 3; `kesinti.txt`, `ios-duzeltme.txt` |
| ses-2 | orta | Safari'de boş yere ilk dokunuş sesi açmayabiliyor, "Müzik Açık" yazıyor | bölüm 3, 9; `kesinti.txt`, `ios-dokunus.txt`, `muzik-dugme2.txt` |
| ses-3 | orta | Boss'un ağır vuruşları telefon hoparlöründe kayboluyor | bölüm 4, 7; `hoparlor.txt`, `beden2.txt` |
| ses-4 | orta | Ritim tıkı 70 şehirde, ritim karosundan uzakta da çalıyor | bölüm 4; `ritim.txt`, `ritim-kosu.txt` |
| ses-5 | orta | Doğa sesi duyulmuyor, 47 şehrin ses kimliği başka bir şehirle aynı | bölüm 6, 15; `yatak.txt`, `kimlik.tsv` |
| ses-6 | orta | Hatıra çanı 40, bayrak arpeji 73 şehirde müziğin tonunun dışında | bölüm 5; `uyum.txt`, `makam-duzelt.txt` |
| ses-7 | düşük | Müzik her adımda eğiliyor | bölüm 4; `pompa.txt` |
| ses-8 | düşük | Menü düğmelerinin çoğu ve bütün "Geri"ler sessiz | bölüm 9; `dugme.txt`, `geri-menu.txt` |
| ses-9 | düşük | Sarsıntı ayarı açılınca da görünmüyor; Co-op, Yarış ve Hızlı Deneme ayarı okumuyor | bölüm 8; `sarsinti.txt`, `sarsinti-doz.txt`, `sarsinti-duzelt.txt` |
| ses-10 | düşük | Co-op ve Yarış'ta boss müziği, Mola kısılması ve titreşim yok | bölüm 10; `coop-ses.txt`, `mola-ses.txt` |
| ses-11 | düşük | Önemli olaylarda titreşim eksik | bölüm 7; `olaylar.tsv` |
| ses-12 | düşük | Hızlı Deneme'de hiç ses yok | bölüm 10; kod |
| ses-13 | düşük | Yeniden doğuş ve Co-op'ta eşin yanına ışınlanma sessiz | bölüm 7; `olaylar.txt` |
| ses-14 | düşük | Takılmadan sonra notalar üst üste çalıyor | bölüm 4; `ios-durum.txt` F |
| ses-15 | düşük | "Hareketi azalt" terazi uyarısını kaldırıyor, parçacığın çoğunu azaltmıyor | bölüm 8; `geri-olay.txt` |
| ses-16 | düşük | Ses ölçüm araçları yanlış tablo yazıyor | bölüm 11; `tablo.txt` |
| ses-17 | iyileştirme | Zemine göre iniş sesi ve kısık ayak sesi | bölüm 4 |
| ses-18 | iyileştirme | iOS uygulaması müziği ilk dokunuşu beklemeden başlatabilir | bölüm 3 |

## 15. 166 şehrin ses kimliği

### Bire bir aynı olan kümeler

| Küme | Yatak | Kök | Dizi (yarım ses) | Şehirler |
|---|---|---|---|---|
| 1 | toz | La | 0,2,3,5,7,9,10,12 | usak, cankiri, kirsehir, atina |
| 2 | yaprak | Do | 0,2,4,5,7,9,11,12 | bursa, eskisehir, paris |
| 3 | yağmur | Re | 0,2,3,5,7,9,10,12 | ordu, rize, giresun |
| 4 | martı | Sol | 0,2,4,5,7,9,10,12 | bartin, amsterdam, sanfrancisco |
| 5 | martı | La | 0,2,3,5,7,9,10,12 | canakkale, antalya |
| 6 | çiçek | La | 0,2,4,5,7,9,10,12 | konya, meksiko |
| 7 | toz | Si | 0,1,3,5,7,8,10,12 | nevsehir, bitlis |
| 8 | toz | Re | 0,1,4,5,7,8,10,12 | adana, kilis |
| 9 | toz | La | 0,1,3,5,7,8,10,12 | diyarbakir, denizli |
| 10 | toz | La | 0,1,4,5,7,8,10,12 | mardin, petra |
| 11 | yaprak | Sol | 0,2,4,5,7,9,10,12 | corum, neworleans |
| 12 | kar | La | 0,2,3,5,7,9,10,12 | sivas, agri |
| 13 | martı | La | 0,1,3,5,7,8,10,12 | van, tekirdag |
| 14 | kar | La | 0,2,3,5,7,8,10,12 | ardahan, kars |
| 15 | yaprak | Do | 0,1,4,5,7,8,10,12 | tokat, osmaniye |
| 16 | yağmur | Re | 0,2,3,5,7,9,10,12 | zonguldak, vancouver |
| 17 | yaprak | Fa | 0,2,3,5,7,9,10,12 | gumushane, berlin |
| 18 | toz | Sol | 0,1,3,5,7,8,11,12 | yozgat, kirikkale |
| 19 | toz | Mi | 0,1,3,5,7,8,11,12 | igdir, semerkant |
| 20 | çiçek | La | 0,2,3,5,7,8,11,12 | yalova, buenosaires |
| 21 | kar | Re | 0,2,3,5,7,9,10,12 | reykjavik, quebec |

### Liste

| # | Defter | Şehir | Yatak | Kök | Dizi (yarım ses) | Aynı küme |
|---|---|---|---|---|---|---|
| 1 | Türkiye | istanbul | martı | Re | 0,1,4,5,7,8,10,12 |  |
| 2 | Türkiye | edirne | yaprak | Re | 0,1,4,5,7,8,10,12 |  |
| 3 | Türkiye | kocaeli | martı | Do | 0,2,3,5,7,8,11,12 |  |
| 4 | Türkiye | bursa | yaprak | Do | 0,2,4,5,7,9,11,12 | 2 |
| 5 | Türkiye | eskisehir | yaprak | Do | 0,2,4,5,7,9,11,12 | 2 |
| 6 | Türkiye | canakkale | martı | La | 0,2,3,5,7,9,10,12 | 5 |
| 7 | Türkiye | izmir | martı | Do | 0,2,4,5,7,9,10,12 |  |
| 8 | Türkiye | antalya | martı | La | 0,2,3,5,7,9,10,12 | 5 |
| 9 | Türkiye | ankara | yaprak | Re | 0,1,3,5,7,8,10,12 |  |
| 10 | Türkiye | konya | çiçek | La | 0,2,4,5,7,9,10,12 | 6 |
| 11 | Türkiye | nevsehir | toz | Si | 0,1,3,5,7,8,10,12 | 7 |
| 12 | Türkiye | kayseri | kar | Do | 0,2,3,5,7,9,10,12 |  |
| 13 | Türkiye | adana | toz | Re | 0,1,4,5,7,8,10,12 | 8 |
| 14 | Türkiye | hatay | çiçek | Re | 0,1,4,5,7,8,10,12 |  |
| 15 | Türkiye | gaziantep | toz | Do | 0,1,4,5,7,8,10,12 |  |
| 16 | Türkiye | sanliurfa | toz | Si | 0,1,4,5,7,8,10,12 |  |
| 17 | Türkiye | diyarbakir | toz | La | 0,1,3,5,7,8,10,12 | 9 |
| 18 | Türkiye | mardin | toz | La | 0,1,4,5,7,8,10,12 | 10 |
| 19 | Türkiye | malatya | çiçek | Re | 0,2,3,5,7,8,10,12 |  |
| 20 | Türkiye | corum | yaprak | Sol | 0,2,4,5,7,9,10,12 | 11 |
| 21 | Türkiye | sinop | yağmur | Do | 0,2,3,5,7,8,10,12 |  |
| 22 | Türkiye | ordu | yağmur | Re | 0,2,3,5,7,9,10,12 | 3 |
| 23 | Türkiye | trabzon | yağmur | Re | 0,2,3,5,7,8,10,12 |  |
| 24 | Türkiye | sivas | kar | La | 0,2,3,5,7,9,10,12 | 12 |
| 25 | Türkiye | van | martı | La | 0,1,3,5,7,8,10,12 | 13 |
| 26 | Türkiye | erzurum | kar | Si | 0,2,3,5,7,9,10,12 |  |
| 27 | Türkiye | ardahan | kar | La | 0,2,3,5,7,8,10,12 | 14 |
| 28 | Türkiye | amasya | yaprak | La | 0,2,3,5,7,9,10,12 |  |
| 29 | Türkiye | mugla | çiçek | Re | 0,2,4,5,7,9,10,12 |  |
| 30 | Türkiye | bayburt | fırtına | Re | 0,2,3,4,7,8,10,12 |  |
| 31 | Türkiye | rize | yağmur | Re | 0,2,3,5,7,9,10,12 | 3 |
| 32 | Türkiye | artvin | yaprak | Do | 0,2,3,5,7,8,10,12 |  |
| 33 | Türkiye | kars | kar | La | 0,2,3,5,7,8,10,12 | 14 |
| 34 | Türkiye | bitlis | toz | Si | 0,1,3,5,7,8,10,12 | 7 |
| 35 | Türkiye | agri | kar | La | 0,2,3,5,7,9,10,12 | 12 |
| 36 | Türkiye | giresun | yağmur | Re | 0,2,3,5,7,9,10,12 | 3 |
| 37 | Türkiye | tokat | yaprak | Do | 0,1,4,5,7,8,10,12 | 15 |
| 38 | Türkiye | denizli | toz | La | 0,1,3,5,7,8,10,12 | 9 |
| 39 | Türkiye | zonguldak | yağmur | Re | 0,2,3,5,7,9,10,12 | 16 |
| 40 | Türkiye | mersin | martı | Si | 0,1,4,5,7,8,10,12 |  |
| 41 | Türkiye | karabuk | toz | Mi | 0,2,3,5,7,8,10,12 |  |
| 42 | Türkiye | aydin | yaprak | Mi | 0,1,3,4,7,8,10,12 |  |
| 43 | Türkiye | balikesir | yaprak | Sol | 0,2,3,5,7,8,10,12 |  |
| 44 | Türkiye | elazig | kar | Re | 0,1,3,5,7,8,10,12 |  |
| 45 | Türkiye | afyon | toz | Fa | 0,1,4,5,7,8,11,12 |  |
| 46 | Türkiye | bingol | çiçek | Mi | 0,2,3,5,7,9,10,12 |  |
| 47 | Türkiye | adiyaman | toz | Sol | 0,1,3,5,7,8,10,12 |  |
| 48 | Türkiye | kastamonu | yaprak | La | 0,2,3,5,7,8,10,12 |  |
| 49 | Türkiye | kutahya | çiçek | Sol | 0,2,3,5,7,9,10,12 |  |
| 50 | Türkiye | samsun | martı | Si♭ | 0,2,3,5,7,9,10,12 |  |
| 51 | Türkiye | isparta | çiçek | Sol# | 0,2,3,5,7,8,10,12 |  |
| 52 | Türkiye | kahramanmaras | yaprak | Fa# | 0,1,4,5,7,8,10,12 |  |
| 53 | Türkiye | manisa | toz | Sol | 0,2,4,5,7,9,10,12 |  |
| 54 | Türkiye | bolu | kar | Mi | 0,2,3,5,7,8,10,12 |  |
| 55 | Türkiye | erzincan | yaprak | Re# | 0,1,4,5,7,8,10,12 |  |
| 56 | Türkiye | tekirdag | martı | La | 0,1,3,5,7,8,10,12 | 13 |
| 57 | Türkiye | gumushane | yaprak | Fa | 0,2,3,5,7,9,10,12 | 17 |
| 58 | Türkiye | tunceli | çiçek | Re | 0,2,3,5,7,8,10,12 |  |
| 59 | Türkiye | burdur | martı | Sol | 0,2,3,5,7,9,10,12 |  |
| 60 | Türkiye | aksaray | toz | Fa# | 0,2,3,5,7,8,10,12 |  |
| 61 | Türkiye | hakkari | çiçek | Mi | 0,1,4,5,7,8,10,12 |  |
| 62 | Türkiye | sakarya | çiçek | Sol# | 0,1,4,5,7,8,11,12 |  |
| 63 | Türkiye | usak | toz | La | 0,2,3,5,7,9,10,12 | 1 |
| 64 | Türkiye | nigde | yaprak | Fa# | 0,1,3,5,7,8,10,12 |  |
| 65 | Türkiye | siirt | toz | Sol | 0,1,4,5,7,8,10,12 |  |
| 66 | Türkiye | kirklareli | yaprak | La | 0,2,4,5,7,9,10,12 |  |
| 67 | Türkiye | yozgat | toz | Sol | 0,1,3,5,7,8,11,12 | 18 |
| 68 | Türkiye | karaman | toz | Si♭ | 0,1,3,5,7,8,10,12 |  |
| 69 | Türkiye | batman | toz | Sol# | 0,1,4,5,7,8,10,12 |  |
| 70 | Türkiye | bilecik | çiçek | Sol# | 0,2,4,5,7,9,10,12 |  |
| 71 | Türkiye | cankiri | toz | La | 0,2,3,5,7,9,10,12 | 1 |
| 72 | Türkiye | igdir | toz | Mi | 0,1,3,5,7,8,11,12 | 19 |
| 73 | Türkiye | osmaniye | yaprak | Do | 0,1,4,5,7,8,10,12 | 15 |
| 74 | Türkiye | duzce | yaprak | Si♭ | 0,2,4,5,7,9,10,12 |  |
| 75 | Türkiye | kirsehir | toz | La | 0,2,3,5,7,9,10,12 | 1 |
| 76 | Türkiye | mus | çiçek | Sol# | 0,1,3,5,7,8,10,12 |  |
| 77 | Türkiye | kilis | toz | Re | 0,1,4,5,7,8,10,12 | 8 |
| 78 | Türkiye | yalova | çiçek | La | 0,2,3,5,7,8,11,12 | 20 |
| 79 | Türkiye | bartin | martı | Sol | 0,2,4,5,7,9,10,12 | 4 |
| 80 | Türkiye | kirikkale | toz | Sol | 0,1,3,5,7,8,11,12 | 18 |
| 81 | Türkiye | sirnak | toz | Mi | 0,1,3,5,7,8,10,12 |  |
| 82 | Avrupa | atina | toz | La | 0,2,3,5,7,9,10,12 | 1 |
| 83 | Avrupa | roma | yaprak | Sol | 0,2,4,5,7,9,11,12 |  |
| 84 | Avrupa | paris | yaprak | Do | 0,2,4,5,7,9,11,12 | 2 |
| 85 | Avrupa | amsterdam | martı | Sol | 0,2,4,5,7,9,10,12 | 4 |
| 86 | Avrupa | prag | yaprak | La | 0,2,3,5,7,8,11,12 |  |
| 87 | Avrupa | viyana | çiçek | Si♭ | 0,2,4,5,7,9,11,12 |  |
| 88 | Avrupa | barselona | martı | Mi | 0,1,4,5,7,8,10,12 |  |
| 89 | Avrupa | lizbon | çiçek | Sol | 0,2,3,5,7,8,10,12 |  |
| 90 | Avrupa | londra | yaprak | Re | 0,2,4,5,7,9,11,12 |  |
| 91 | Avrupa | berlin | yaprak | Fa | 0,2,3,5,7,9,10,12 | 17 |
| 92 | Avrupa | venedik | martı | Si | 0,2,4,6,7,9,11,12 |  |
| 93 | Avrupa | budapeste | çiçek | Re | 0,2,3,6,7,8,11,12 |  |
| 94 | Avrupa | reykjavik | kar | Re | 0,2,3,5,7,9,10,12 | 21 |
| 95 | Avrupa | edinburgh | martı | Sol | 0,2,4,7,9,9,12,14 |  |
| 96 | Avrupa | kopenhag | martı | Sol | 0,2,4,6,7,9,11,12 |  |
| 97 | Avrupa | dubrovnik | martı | Re | 0,2,4,5,7,9,11,12 |  |
| 98 | Avrupa | sevilla | çiçek | Mi | 0,1,3,5,7,8,10,12 |  |
| 99 | Avrupa | krakov | yaprak | Si | 0,2,3,5,7,9,10,12 |  |
| 100 | Avrupa | floransa | çiçek | Sol | 0,2,4,5,7,8,11,12 |  |
| 101 | Avrupa | salzburg | yaprak | Re | 0,2,4,7,7,9,12,16 |  |
| 102 | Avrupa | bergen | yağmur | Mi | 0,2,3,5,7,7,10,12 |  |
| 103 | Avrupa | porto | martı | Sol | 0,2,3,5,7,9,11,12 |  |
| 104 | Avrupa | stokholm | kar | Sol | 0,2,3,7,9,10,12,14 |  |
| 105 | Avrupa | bruksel | çiçek | Fa | 0,2,4,6,7,9,11,12 |  |
| 106 | Avrupa | zurih | martı | Fa | 0,4,6,7,9,12,14,16 |  |
| 107 | Avrupa | pisa | yaprak | Re | 0,4,7,9,12,14,16,19 |  |
| 108 | Avrupa | nurnberg | kar | Do | 0,4,7,9,12,14,16,19 |  |
| 109 | Avrupa | cenevre | martı | La | 0,4,7,9,11,12,16,19 |  |
| 110 | Avrupa | napoli | martı | Sol | 0,1,3,5,7,8,11,12 |  |
| 111 | Avrupa | dublin | yağmur | Re | 0,2,4,5,7,10,12,14 |  |
| 112 | Avrupa | valensiya | çiçek | La | 0,2,4,5,7,8,12,14 |  |
| 113 | Amerika | newyork | yaprak | Fa | 0,2,3,5,6,7,10,12 |  |
| 114 | Amerika | meksiko | çiçek | La | 0,2,4,5,7,9,10,12 | 6 |
| 115 | Amerika | havana | martı | Do | 0,2,4,5,7,9,11,12 |  |
| 116 | Amerika | rio | martı | Sol | 0,2,4,6,7,9,10,12 |  |
| 117 | Amerika | buenosaires | çiçek | La | 0,2,3,5,7,8,11,12 | 20 |
| 118 | Amerika | cusco | toz | La | 0,3,3,5,7,10,10,12 |  |
| 119 | Amerika | sanfrancisco | martı | Sol | 0,2,4,5,7,9,10,12 | 4 |
| 120 | Amerika | chicago | yaprak | La | 0,3,5,6,7,10,10,12 |  |
| 121 | Amerika | neworleans | yaprak | Sol | 0,2,4,5,7,9,10,12 | 11 |
| 122 | Amerika | honolulu | çiçek | Do | 0,2,4,5,7,9,10,12 |  |
| 123 | Amerika | quebec | kar | Re | 0,2,3,5,7,9,10,12 | 21 |
| 124 | Amerika | cartagena | çiçek | La | 0,3,5,7,10,12,15,15 |  |
| 125 | Amerika | valparaiso | martı | Fa | 0,2,4,5,7,9,10,12 |  |
| 126 | Amerika | montevideo | çiçek | Mi | 0,3,5,7,10,12,15,15 |  |
| 127 | Amerika | oaxaca | toz | La | 0,2,4,5,7,9,10,12 |  |
| 128 | Amerika | vancouver | yağmur | Re | 0,2,3,5,7,9,10,12 | 16 |
| 129 | Amerika | kito | yaprak | Mi | 0,3,5,7,10,12,15,17 |  |
| 130 | Amerika | toronto | yaprak | La | 0,2,4,7,9,11,12,16 |  |
| 131 | Amerika | lapaz | çiçek | Re | 0,3,5,7,9,10,12,15 |  |
| 132 | Amerika | houston | yaprak | Mi | 0,4,6,7,11,12,16,18 |  |
| 133 | Amerika | uyuni | toz | La | 0,3,5,7,10,12,15,17 |  |
| 134 | Amerika | nazca | toz | La | 0,3,5,7,8,10,12,15 |  |
| 135 | Amerika | losangeles | martı | Re# | 0,2,3,4,7,9,12,14 |  |
| 136 | Amerika | panama | yaprak | Fa | 0,2,4,7,9,12,14,16 |  |
| 137 | Amerika | montreal | kar | Sol | 0,4,5,7,9,12,16,17 |  |
| 138 | Asya | tokyo | çiçek | La | 0,1,1,5,7,8,8,12 |  |
| 139 | Asya | kyoto | çiçek | La | 0,2,3,3,7,8,8,12 |  |
| 140 | Asya | seul | yaprak | Sol | 0,2,2,5,7,9,9,12 |  |
| 141 | Asya | pekin | çiçek | La | 0,2,2,5,7,7,10,12 |  |
| 142 | Asya | bangkok | çiçek | Si♭ | 0,2,4,4,7,9,9,12 |  |
| 143 | Asya | semerkant | toz | Mi | 0,1,3,5,7,8,11,12 | 19 |
| 144 | Asya | jaipur | çiçek | Re | 0,2,4,6,7,9,11,12 |  |
| 145 | Asya | hongkong | martı | Sol | 0,2,4,4,7,9,9,12 |  |
| 146 | Asya | singapur | çiçek | Re# | 0,2,4,4,7,9,9,12 |  |
| 147 | Asya | kathmandu | yaprak | Re | 0,2,5,7,7,9,9,12 |  |
| 148 | Asya | petra | toz | La | 0,1,4,5,7,8,10,12 | 10 |
| 149 | Asya | hanoi | çiçek | La | 0,2,5,7,9,12,14,14 |  |
| 150 | Asya | isfahan | yaprak | Mi | 0,1,3,5,7,8,10,12 |  |
| 151 | Asya | dubai | toz | Re | 0,2,3,5,7,8,11,12 |  |
| 152 | Asya | sanghay | martı | Do | 0,2,4,7,9,12,14,16 |  |
| 153 | Asya | varanasi | çiçek | Fa | 0,1,4,5,7,8,11,12 |  |
| 154 | Asya | taipei | yağmur | Si | 0,3,5,7,10,12,15,17 |  |
| 155 | Asya | osaka | yaprak | Re | 0,1,5,7,8,12,13,17 |  |
| 156 | Asya | ulanbator | toz | Sol | 0,2,4,7,9,12,14,16 |  |
| 157 | Asya | manila | martı | La | 0,2,5,7,9,12,14,17 |  |
| 158 | Asya | siemreap | çiçek | Si♭ | 0,2,4,7,9,12,16,19 |  |
| 159 | Asya | baku | martı | La | 0,1,4,5,7,8,10,12 |  |
| 160 | Asya | sian | toz | Re | 0,3,5,7,10,12,15,19 |  |
| 161 | Asya | kanazawa | kar | Si | 0,1,5,7,8,12,13,17 |  |
| 162 | Asya | dunhuang | toz | Sol | 0,2,5,6,7,9,12,14 |  |
| 163 | Asya | chongqing | yaprak | Re | 0,2,5,7,10,12,14,17 |  |
| 164 | Asya | yogyakarta | çiçek | Mi | 0,1,3,7,8,12,13,15 |  |
| 165 | Asya | tiflis | yaprak | Mi | 0,2,3,5,7,9,10,14 |  |
| 166 | Asya | kualalumpur | yaprak | Si♭ | 0,1,4,5,7,9,12,13 |  |
