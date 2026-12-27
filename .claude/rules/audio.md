---
paths:
  - "game/audio.ts"
  - "game/music.ts"
  - "game/ambience.ts"
  - "scripts/audio-render.cjs"
---

# Ses dili: düşük kortizol (25 Kasım 2026, kullanıcı kararı)

Referans: kullanıcının paylaştığı el boyaması oyun videosu ("Getting There"). Çözümlemesi: davul yok; uzun soluklu,
yavaş kabarıp sönen akor ikilileri (dem), tepede uzun çınlayan çan / müzik kutusu notaları, derin ve seyrek bas,
altında doğa sesi (kuş, rüzgâr, su). Ses ~−18 LUFS, dinamik aralığı dar (LRA ~2,5): hiçbir şey birden patlamaz.

- **Tek beste** (`music.ts` jenerik) kalır; şehre özgü şarkı yok (24 Kasım kararı). Tempo ~64 BPM, sallantı en çok 0,08.
- **Tek istisna dans şarkısı** (23 Aralık 2026, kullanıcı: "dans müziği çalsın"): `music.ts` `danceTheme`, 116 BPM, 32 ölçü, davullu. Yalnız yolcu
  dans ederken jenerikle yer değiştirir (`audio.ts` `setDance`), bitince jenerik kaldığı ölçüden sürer. Tempo `dances.ts` `BPM`den gelir; ikisi ayrı
  yazılmaz. Düzey jenerikten en çok ~2 LUFS yüksek (`ONLY=dans … audio-render.cjs`). Bölüm müziğine davul taşıma.
- **Bestede davul yok.** Davul (kick, rim, hat, tom) yalnız boss katmanında (`battle`) ve orada da kısık. Yeni bölüm ya da
  çalgı eklerken davul ekleme; ritmi bas ve piyanonun kırık akoru taşır (`tests/music.test.ts` "düşük kortizol").
- **Dem her ölçüde**, yavaş girer (≥1,5 sn) ve bir sonrakinin içine karışarak söner. **Çan** (`bell`) akorun tonlarından,
  yüksekte (MIDI ≥ 74), seyrek: ezgili ölçüde en çok bir, nefeste iki nota.
- **Piyano keçeli**: süzgeç tepesi düşük (≤ 3,6 kHz), titreme az. Yankı geniş (3,6 sn), çan ve ney yankıda uzun kalır.
- **Doğa sesi** (`ambience.ts`): şehrin `CITY[şehir].weather`ından `bedOf` (rüzgâr, dalga, yağmur, kuş, cırcır); menüde
  `MENU_BED`. Müzik ses düzeyine bağlıdır, molada yarıya iner. Müzik değil, yerin sesidir: kısık kalır (müziğin ~15 dB altı).
  Yeni hava türü eklenirse `bedOf`'a yaz (switch tam olmalı; tip denetler) ve testi genişlet.
- **Efektler** müzikle aynı havada: piyano tınısında çan (`chime`), şehrin makamında, kare / testere dalga yok, efekt yolu
  ~3 kHz alçak geçiren + kısa oda. Yeni efekt sert ve kuru olmasın; sık çalanı (zıplama, iniş) çok kısık.
- **Kesinti (iPhone):** arama, Siri ya da kulaklık çıkınca bağlam `interrupted` / `suspended` olur; `audio.ts` `wake` her dokunuşta ve durum
  değişince yeniden açar, durmuşken efekt biriktirmez. Dinleyici `once` olmaz.
- **Perde ve düzey:** efektin notası `effectScale` ile şehrin dizisine oturur; yedi basamak bitince `effectNote` yükselmeyi sürdürür (zincir hiçbir şehirde düşmez) ve aynı perdeli şehirler `cityBell` ile ayrı çan tınısı alır; boss vuruşunda telefon hoparlörünün verdiği orta gövde (`body`)
  bulunur; doğa sesi müziğin ~20 dB altındadır. Ritim karosunun vuruşu yalnız 14 karo yakındayken çalar.
- **Kanıt:** `PORT=3100 node scripts/audio-render.cjs <klasör>` (ortam-* parçaları doğa sesini de çalar) →
  `python3 scripts/audio-render-analysis.py <klasör>`; spektrumda kuş cıvıltısı 2-4 kHz'de seyrek çizgiler, rüzgâr alt-ortada
  yumuşak bant olarak görünmeli: `ffmpeg -i x.wav -lavfi showspectrumpic=s=1600x400:scale=log:fscale=log:stop=6000 x.png`.

**Ses düzeyi ayarı (1 Aralık 2026, kullanıcı).** Sürgü (0-100) kazanca karesel eğriyle gider (`audio.ts` `volumeGain`: %50 ≈ -12 dB,
%10 ≈ -40 dB); doğrusal kazançta üst yarı fark etmiyor, alt uçta ses birden kesiliyordu. Efekt sürgüsü bırakılınca o düzeyde kısa
bir çan örneği çalar (`previewSfx`), müzik sürgüsü oynatılırken molanın kısıklığı 1,6 sn kalkar (`previewMusic`). Düzeyi sıfır olan
ses açılınca %50'den açılır. Ayar Mola ve Ayarlar'da aynı bileşen (`CityBanner.tsx` `Level`, `onCommit`).
