# C kümesi: cümle değişikliğiyle çözülmeyen konular

Sıra önem sırasıdır. Hiçbiri `c.onay.json` içinde değildir.

## Önce karar isteyenler (saygı)

1. **Honolulu, Dev Tiki** (`game/boss.ts` 185, `bossDraw.ts`). Kutsal kiʻi heykelinin turistik karikatürü ve üstüne basılarak yeniliyor; “tiki” sözü de Hawaii dilinden değil. Kiʻi’ye benzemeyen bir bekçi gerekir (öneri: dev kıyı yengeci ya da lav kayası).
2. **Katmandu, maymunlar** (`game/art.ts` 2515). Swayambhunath’ın maymunları kutsal sayılır; yer düşmanı “monkey” ezilebiliyor. Tabela “dokunma” diyecek, düşman türü değişmezse metin oyunla çelişir. **Metin ile tür değişikliği birlikte girmeli.**
3. **Katmandu, Pashupatinath**: ghat ölü yakılan kutsal basamaktır; dikenli engelin çizimi ghat basamağı olmamalı.
4. **Bangkok, Yeşil Yakşa** (`game/boss.ts` 175): ülkenin en kutsal tapınağının kapı bekçisi, üstüne basılarak yeniliyor. En azı: Wat Phra Kaew adını çıkarıp uydurma bir bekçi yapmak. Gonglar da ayakla çalınıyor; metin “çal” oldu, oynanış aynı kaldı.
5. **Jaipur, tavus** (`game/boss.ts`): ulusal kuş. Yalnız bir cümleyi “kukla” yapmak boss’un adı, sözleri ve canlı tavus çizimiyle çelişeceği için reddedildi. İstenirse ad, çizim ve bütün sözler birlikte ahşap kathputli kuklasına çevrilir.
6. **Singapur, Merlion**: Singapur Turizm Kurulu simgenin kullanımını izne bağlar; boss olarak kullanımı hak ve saygı açısından gözden geçirilmeli.

## Çizim metni ya da şehri yalanlıyor

- **Pekin kırlangıç uçurtması başka şehirlerde**: Dubrovnik (metin teleferik diyor), Katmandu, Honolulu, Edinburgh. Dubrovnik’te teleferik kabini, öbürlerinde yerel uçurtma.
- **Araç ve tekne kaplaması** (`drawVehicle`, `BOAT_SKIN`): Katmandu, Singapur (metin artık “MRT metrosu”) ve New Orleans’ta Prag tramvayı; Honolulu’da outrigger kanosu yerine Amsterdam teknesi. New Orleans metni yeşil vagon diyor.
- **Katmandu dua çarkı** dişli olarak çiziliyor; dua çarkı (mani) silindiri olmalı.
- **“usta” görünüşü aşçı külahı takıyor**: Petra çaycısı Atallah, Honolulu ukulele ustası Keoni, New Orleans trompetçisi Satchel, Reykjavik taş ustası Gunnar. İşlerine uygun başlık gerekir.
- **New Orleans, kostümcü Marguerite Teyze**: `look: 'zanaatkar'` bıyıklı erkek çiziyor. **Reykjavik, Katla**: görünüşü adıyla uyuşmuyor. **Katmandu, Keşiş Tenzing**: keşiş kalıbı yok.
- **Ten rengi**: Satchel, Raj, Pasang ve Honolulu insanları kendi bölgelerine göre fazla açık.
- **Hatıra çizimi**: Katmandu momosu Çin usulü bambu sepette. Metal katlı tencere daha doğru olabilir; ikinci bağımsız kaynak bulunamadığı için metin de değişmedi.
- **Bangkok**: sampandaki maymun sözü sincaba çevrildi; sahnede yazıya bağlı maymun çizimi varsa o da değişmeli.

## Kayıt göçü isteyen ad değişiklikleri

Hikâye kişisinin Türkçe adı kayıt anahtarıdır (`game/stories/keys.ts`, `scripts/story-keys.ts`). Yalnız metni değiştirmek oyuncunun kaydını düşürür.

- **Kyoto, Genzo**: Tokyo’da da Genzō var, ikisi de tatlı ustası. Öneri Shigeo (`levels.ts`, `content.en.ts`, `stories/kyoto.ts` ve göç). Üçü içinde en gerekli olan bu.
- **Reykjavik, Sigrid**: İzlanda biçimi Sigríður, günlük Sigga. İsteğe bağlı.
- **Singapur, Ah Seng**: aynı adla anılan gerçek bir kopi tezgâhı var, sahibi 2019’da öldü. Ad çok yaygın; isteğe bağlı (öneri Boon).

## Toplu dil düzeltmeleri

- **İngilizce alt başlıklar**: dünya şehirlerinin 46 kadarı Title Case değil. C kümesindekiler onay dosyasında; kalanlar: cartagena, taipei, stokholm, bruksel, zurih, kito, toronto, lapaz, manila, pisa, nurnberg, cenevre, houston, uyuni, nazca, baku, sian, kanazawa, dunhuang, napoli, dublin, valensiya, losangeles, panama, montreal, chongqing, yogyakarta, tiflis, kualalumpur. En iyisi bir testle korumak.
- **Aynı araç için iki söz**: Tokyo “Çekçekçi Sōta”, Kyoto “Rikşacı Rentaro”. TDK’de “çekçek” var, “rikşa” yok; Rentaro kayıt anahtarıdır (`stories/keys.ts` 206), adı değişirse göç gerekir.
- **“Hindistan cevizi”** (TDK: büyük H, ayrı) oyunda üç biçimde yazılıyor: hindistancevizi, hindistan cevizi, Hindistan cevizi. Öbür kümelerin düzeltmeleri de aynı yazıma çekilmeli: valparaiso, yogyakarta, manila, cartagena, kualalumpur, honolulu.
- **“Vár tepesi”, “Petit-Champlain sokağı”** gibi yer adlarında tür adı küçük; başka cümlelerde “Urca Tepesi” diye büyük. Tek kural seçilmeli.
