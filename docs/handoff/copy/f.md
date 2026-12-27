# f kümesi · yapısal işler (metin değiştirmekle bitmeyenler)

## Yapılmalı
1. **Konya boss çizimi** (`game/bossDraw.ts` ~2216-2290): topacın başındaki Mevlevi sikkesi ile destarı ve semazen gibi açık kolları kaldır; oyuncu sikkenin üstüne basıyor. Tepeye düz ahşap topuz yeter. Ad `f.onay.json` ile “Çini Topaç / The Tiled Top” oluyor; ikisi birlikte yapılmalı. Yorum satırı da güncellensin.
2. **Erzurum parkur adı**: `game/puzzles/nightmare-east.ts` 14. satır `Palandöken Çığ Yolu` → `Palandöken Kar Yolu` ve `lib/ui.en.ts` 2451 anahtarı `'Palandöken Kar Yolu': 'Palandöken Snow Run'`. İkisi aynı anda değişmeli (İngilizcesi TR anahtarla bulunuyor), bu yüzden onay dosyasına konmadı. id (`kabus-erzurum-palandoken`) kalır. Aynı dosyanın 5-7. satırlarındaki “çığ” sözlü yorumlar ile `bossDraw.ts` 2034 yorumu da güncellensin.
3. **Kişi adı tekrarları** (kural: adlar oyunda tekrar etmez). Görünüm eşlemesi (npclook) ve `stories/keys.ts` ada bağlı olduğu için tek elden, toplu yapılmalı:
   - Ordu: `signatures.ts` “Fındıkçı Hatice” (aynı şehirde Fındıkçı Hatice Teyze var) → Zekiye
   - Malatya: “Kayısıcı Fatma” (Kayısıcı Fadime Teyze ile karışıyor)
   - Bursa Kenan / İstanbul Balık-Ekmekçi Kenan → Zihni
   - Çanakkale Gülsüm / Kocaeli Pişmaniyeci Gülsüm Teyze → Vildan (hikâye anahtarı; kayıtlı ilerleme bağlıysa göç)
   - Okuyucuların saydığı öbürleri: Osman, Defne, Recep, Ali, Mehmet, Zeynep, Şükrü, Mustafa, Halil, Hasan, Cemal, Nuri, Sabri, Rıfat, Nesrin, Kadir, Fadime
4. **Çakışma**: Nevşehir “Yeraltında ışık, havadan değerlidir.” hem `a.onay.json`’da (yalnız yazım) hem burada (cümlenin bütünü) var. a’daki kayıt atlansın, buradaki zaten “Yer altında” yazıyor. Ağrı’nın çığ sözü e3.json’da düzeltildiği için buraya konmadı; e onayında düşerse ikinci kez bakılsın.

## Kullanıcıya sorulmalı
5. **Takma adlar**: Çorum “Çorumçe” ve Malatya “Erik Diyarı” için kaynak yok (Malatya “kayısı diyarı” diye anılır); Bayburt’un “Uktun”u ise oyundaki yolcunun adı. Üçü de bilerek konmuş kişisel adlara benziyor, bu yüzden değiştirilmedi. Defter Bilmecesi “{x} diye de anılan şehir hangisi?” diye sorduğu için çocuğa gerçek bilgi gibi görünüyor: adlar kalacaksa bu üç şehir `lib/quiz.ts` takma ad sorusundan çıkarılsın.
6. **Gökçekuş**: çizim martı, ad bütün oyunda (enemy adı, İstanbul, Kocaeli, Trabzon) bilinçli bir uydurma gibi. Türkçesi kalabilir; İngilizcede “Gökçekuş birds” anlaşılmıyor, “gulls” önerilir. Tek şehirde değiştirmek tutarsızlık doğurur, hepsi birden yapılmalı.

## İsteğe bağlı
7. **Mardin, Yılanlar Kraliçesi**: Şahmaran efsanede bilge ve iyi bir varlık; oyunda yalnız rakip. Bilgi sayfasına ya da bir şehir insanına şu cümle eklenebilir: “Efsanede Şahmaran bilge ve iyi yüreklidir; sırrını tutana dost kalır.” / “In the legend Shahmaran is wise and kind-hearted, a friend to whoever keeps her secret.”
8. **Ardahan, Çıldır Kuğusu**: kuğunun Çıldır’da görüldüğünü bulan olmadı, olmadığı da kanıtlanmadı. Metin bilgi diye sunmuyor; kalabilir.
9. **Peribacası**: şehirde “peri bacası” (7 yer) ve “peribacası” (hikâye) karışık. Okuyucu bitişiği ayırmayı önermişti; sözlük biçimi bitişik olduğu için reddedildi. Tek biçim istenirse `levels.ts` ve `flagMoments.ts` bitişik yapılsın.
10. **“Kırk yıldır” kalıbı** 40’tan çok şehir insanında geçiyor (İstanbul, Mersin, Bolu, Zonguldak, Artvin, Paris, Tokyo, Atina…). Yeni metinlerde kullanılmasın, eskilerin bir bölümü çeşitlendirilsin.
11. `Write it in your book` biçimindeki birkaç satır (bati, ic, karadeniz) doğru İngilizce, dokunulmadı.
