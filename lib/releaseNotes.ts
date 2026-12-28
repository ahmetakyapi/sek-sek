import type { BookId } from '@/game/types'

/** Basınca gidilen yer: ekran, defter ya da doğrudan şehir */
export type NoteGo = 'modes' | 'shop' | BookId | `sehir:${string}`
/**
 * `art`: `public/images/news/<ad>.webp`, oyunun içinden kare. `sehir:` notlarında ayrıca `<ad>-clip.webp` vardır: mekaniğin
 * üç saniyelik hareketli görüntüsü (`npx tsx scripts/autoplay.ts <şehir> <dizin> --anlar`, sonra `--klip=<sn>-<sn>`).
 */
export type ReleaseNote = [title: string, body: string, art?: string, go?: NoteGo]

/** Yeni şehirle gelen yenilikler: "Yolda Neler Değişti" notunda o şehir yeni görünürken anlatılır (başlık, bir cümle, isteğe bağlı resim ve yer) */
export const RELEASE_NOTES: Record<string, ReleaseNote[]> = {
  sakarya: [
    ['81 İl Tamam', 'Yirmi yeni şehirle Türkiye’nin bütün illeri yolda: Sakarya, Uşak, Niğde, Siirt, Kırklareli, Yozgat, Karaman, Batman, Bilecik, Çankırı, Iğdır, Osmaniye, Düzce, Kırşehir, Muş, Kilis, Yalova, Bartın, Kırıkkale ve Şırnak.'],
    ['Yeni Yollardan', 'Hasankeyf’in mağara kenti ve Dicle’de kelek, Dupnisa Mağarası, Cacabey’in yıldız kubbesi, Karatepe’nin kabartmaları, Amasra Kalesi ve Kemere Köprüsü, Cudi’nin doruğu.'],
    ['İstanbul ve Mardin Yenilendi', 'İstanbul’da Yerebatan Sarnıcı’nda sütun başlarından sek ya da yüz, Şehir Hatları vapuruyla Kız Kulesi’ne geç; Mardin’de damdan dama koş, Kasımiye’nin su kanalında akışla zıpla.'],
    ['Modlar Yenilendi', 'Modlar ekranı on kutucuğa indi; benzer modlar tek kutucukta çeşit olarak toplandı. Bugün kartlarında günlük, üçlü, turnuva ve haftanın etkinliği bir arada.'],
    ['Bölge Kupası', 'Yedi bölgenin kupası: bölgede bitirdiğin şehirlerin kesitleri ve boss’ları arka arkaya; düşmeden bitirene altın.'],
    ['Haftanın Şehri ve Ayın Gezgini', 'Her hafta herkese aynı şehir, bitirene ve altın alana ödül; ayda en çok şehir bitirenlerin sıralaması.'],
    ['Boss’ların Yeni Hamleleri ve Hafızası', 'Yerden dalga, gökten yağmur ve üçlü gülle; boss’lar seni hatırlar, son karşılaşmanıza göre konuşur.'],
    ['Daha Canlı Hareket', 'Zıplayış, tepe, düşüş ve iniş pozları yenilendi; kanat çırpışı, dash izi ve iniş tozu daha yumuşak.'],
  ],
  burdur: [
    ['Üç Yeni Şehir', 'Burdur, Aksaray ve Hakkâri: flamingolu gölde kanat halkaları, İnsuyu Mağarası ve Salda’da yüzme; tuz havuzlarında nitroyla setten sete, Hasan Dağı’nda sıcak hava ve tüyle süzülüş, Aşıklı Höyük’te damdan iniş; Zap’ın halatları, Cilo zirvelerinde uçuş ve donup çözülen buzul gölleri.'],
    ['Kum Saati', 'Haftanın kesitleri arka arkaya, tek zaman bankasıyla: her biten kesit kum saatine süre ekler, kum bitince koşu biter. Haftalık sıralama.'],
    ['Yolcu Takvimi ve Yeni Görevler', 'Her gün bir koşu bitir, yedinci günde büyük ödül ve Yolcu Laciverdi atkısı. Günlük ve haftalık görev havuzu büyüdü.'],
    ['Altı Yeni Parkur', 'Usta’da Ayder Şelale Yolu, SEKA Kâğıt Fabrikası, Kapalıçarşı Kapıları ve Manyas Kuş Cenneti; Efsane’de Alsancak Limanı ve Nemrut Kalderası.'],
    ['Güç Kuralları', 'Kanatlı ile havada bir kez daha zıpla, Hızlı Koşu ile rüzgâr gibi koş, Süzülüş ile zıplamayı basılı tutup süzül. Kurallı Koşu’da şimdi, Günlük Meydan Okuma’da ve Haftanın Etkinliği’nde yakında.'],
    ['Mağaza Setleri', '12 set; eksik parçaları tek dokunuşla al ve giy. Alabileceklerin süzgeci, Dolabım ve üç kayıtlı kombin; 7 yeni saç, 11 yeni aksesuar, yeni renk ve desenler.'],
    ['Boyalı Su, Bayrak ve Kapı', 'Su derinleştikçe koyulaşır, gök yansır, kıyıda köpük; bayrak rüzgârda dalgalanır, kapılar şehrin taşından kemer.'],
  ],
  tekirdag: [
    ['Üç Yeni Şehir', 'Tekirdağ, Gümüşhane ve Tunceli: Uçmakdere’nin sıcak havası ve tüyle süzülüş; gümüş madeninin bantları ve Tomara Şelalesi; Munzur Gözeleri, Keban’ın feribotları ve birbirine bağlı gözeler.'],
    ['Görevler ve Sezon Yolu', 'Her gün üç görev, her hafta dört görev ve bir sandık; kazandığın puanla her ay yeni bir Sezon Yolu ve sezona özel atkı.'],
    ['Haftanın Etkinliği', 'Her hafta bir kural ve üç şehir; üçünü bitir, Skor Tablosu’nda Etkinlik ve Sezon sıralamasına gir. Mağaza’da her gün Günün Vitrini.'],
    ['Daha Zengin Zemin', 'Taşta boya dokusu, çatlak ve liken; su kıyısında ıslak taş, çıkıntıların altında gölge; buz ve ıslak taş artık parıldar.'],
  ],
  manisa: [
    ['Üç Yeni Şehir', 'Manisa, Bolu ve Erzincan: yürüyen üzüm sergileri ve Artemis’in sütunları; donup çözülen Abant ve Yedigöller’de dalış; Karanlık Kanyon ve Kemaliye Taş Yolu’nun renkli tünelleri.'],
    ['Daha Güzel Zemin', 'Bütün şehirlerde zemin ve duvarlar elden geçti: taşta çatlak, toprakta katman, yüzeyde ışık ve gölge.'],
  ],
  isparta: [
    ['İki Yeni Şehir', 'Isparta ve Kahramanmaraş: gül bahçeleri, lavanta tepeleri ve Eğirdir Gölü; bakırcıların çekiçleri, dondurmacının ritmi, Maraş Kalesi ve Ahır Dağı’nın çamları.'],
    ['Boss Kulesi', 'Yendiğin boss’larla kat kat tırman: her kat bir öncekinden hızlı, üç hakkın var. O hafta herkes aynı kuleyi çıkar.'],
    ['Daha Zeki Boss’lar', 'Atışlar artık arenanın her yerine varır ve düşeceği yer yerde işaretlenir; boss öfkelenince bunu belli eder, iki boss sırayla saldırır.'],
    ['Dash ve Teleferik', 'Dash’te hava halkası, ışıklı iz ve hız çizgileri; teleferikte yeni asılma pozu.'],
  ],
  kutahya: [
    ['İki Yeni Şehir', 'Kütahya ve Samsun: çini fırınlarının seni yukarı taşıyan sıcak havası, Aizanoi’nin Zeus Tapınağı, Bandırma Vapuru, Amisos’un teleferiği ve Kızılırmak Deltası.'],
    ['Çarkıfelek', 'Çarkı çevir: bir şehir ve bir kural çıkar. Bitir, Mağaza parçası kazan; günde üç ödüllü çevirme.'],
    ['Defter Bilmecesi', 'Gezdiğin şehirleri ne kadar hatırlıyorsun? Hatıralar, boss’lar ve bilgilerden on soru.'],
    ['Daha Canlı Yol', 'Yüksekten inince toz, bayrakta ışık halkası, suya dalınca dalga, karda ayak izi; hatıralar pırıldayarak toplanır.'],
  ],
  adiyaman: [
    ['İki Yeni Şehir', 'Adıyaman ve Kastamonu: Nemrut’un taş başları, Cendere Köprüsü, kale burcu ve içine gireni aşağı çeken şelaleler.'],
    ['Efsane Parkurları', 'Mücadelelere yeni kademe ve dört yeni Usta Parkuru: termal, donan buz, yüzen ada ve havuz teyzesi.'],
    ['Mağaza Yenilendi', 'Karakteri 360° döndür; yeni saçlar, renkler, desenler, ifadeler ve on iki yeni aksesuar.'],
  ],
  bingol: [
    ['Yeni Şehir: Bingöl', 'Bin göl, Çır Şelalesi, arılı yayla ve Solhan’ın üstüne basınca batan yüzen adaları.'],
    ['Okunur Yazılar', 'Konuşma balonları yazıldıkça büyür; hatıra, nazar ve checkpoint bildirimleri yenilendi.'],
    ['Teyzeler Konuşuyor', 'Afyon’un havuz teyzeleri artık “Burası bizim!”, “Telefonu bırak!” diye bağırıyor; kahvaltı büfesi de zenginleşti.'],
  ],
  afyon: [
    ['Yeni Şehir: Afyon', 'Kara kayanın kalesi, Frig Vadisi ve termal otelin içi: döner kapı, açık büfe, buhar odası.'],
    ['Havuz Teyzeleri', 'Sıcak havuzdaki teyzeler sağa sola bakar; “Hı?” derse dönecek. Görürse “Aaaa!” deyip havlu fırlatır: sırtı dönükken geç ya da dal.'],
    ['Su Düşmanları Geri Döndü', 'Zonguldak ve Karabük’ün sularındaki Esoli ve piranalar artık gerçekten yüzüyor.'],
  ],
  balikesir: [
    ['İki Yeni Şehir', 'Balıkesir ve Elazığ: yükselen sıcak havayla kanatsız uçuş ve saat gibi donup eriyen su.'],
    ['Termal', 'Balıkesir’de tüylerin uçuştuğu sütuna gir: seni yukarı taşır, tepesinden yana atlarsın.'],
    ['Donan Su', 'Elazığ’da Buzluk Mağarası ve Hazar Gölü bir donar bir erir: buzken yürü, suyken dal.'],
    ['Günlük Meydan Okuma', 'Tek Can’da şehrin başına dönüş artık açıkça yazar; çıkışta hakkının biteceği söylenir.'],
  ],
  karabuk: [
    ['İki Yeni Şehir', 'Karabük (Safranbolu) ve Aydın (Efes): ikisi de Çok Zor, kendi bulmaca ve zamanlamalarıyla.'],
    ['Günün Üçlüsü', 'Günlük Meydan Okuma, Günün Mücadelesi ve Günün Boss’u; her biri ayrı sıralamada.'],
    ['Yolcuya Özel Kılık', 'Uktun ve Memo ayrı kombin giyer; alınan parça o yolcuya aittir.'],
    ['Daha Çok Mücadele', 'Yeni ve daha zor mücadeleler, iki yeni Öfke Parkuru.'],
    ['Düzenleyici ve Topluluk', 'Daha çok hazır parça, harita sihirbazı; yayındaki haritanı aynı bağlantıyla güncelle.'],
  ],
  mersin: [
    ['Kovalamaca', 'Bir Kangal izini sürüyor: dur, yetişsin. Modlar ekranında kendi kartı var.'],
    ['Co-op’ta Parkur ve Omuz Sekmesi', 'Eşinin başına inerken zıpla, yükseğe sek. Ortak can, kısa ip, zamana karşı.'],
    ['Düello Şartları', 'Beş tur, kısa parkurlar, düşüş cezası, Hatıra Avı ve avantaj.'],
    ['Kâbus ve Çifte Boss Rush', 'Boss’lar en sert hâlinde ya da ikişer ikişer.'],
    ['Boss Tasarımcısı', 'Bölüm Düzenleyici’de iki boss, kademe, hız ve can seç; gelgit suyu da karolarda.'],
  ],
  osaka: [
    ['On Şehir Daha', 'Avrupa’da Stokholm, Brüksel ve Zürih; Amerika’da Kito, Toronto ve La Paz; Asya’da Osaka, Ulan Batur, Manila ve Siem Reap. Hepsi Çok Zor.'],
    ['Dört Yeni Bulmaca', 'Çan sırasını panodan oku, nöbet taşlarında zıplayışını say, terazide bir kefeyi batırıp öbürüne geç, nefes alan bacada tam zamanında tırman.'],
    ['Günün Parkurları', 'Günün Çeşitleri’nde her gün üretilen üç yeni harita: Sabah, Öğle ve Gece Parkuru. Serbest tekrar, her birinin kendi sıralaması var.'],
    ['Günün Çeşitleri', 'Günlük Meydan Okuma’nın yanında Ayna, Boss Üçlüsü, Çeşni ve Hasat; hepsi serbest tekrar. Modlar’da.'],
    ['Boss’lara İki Yeni Hamle', 'İkizler’de üçe ayrılır, gerçeğini yerdeki gölgesinden tanı; Kıskaç’ta iki uçtan ışık perdesi yürür.'],
    ['Hacimli Yolcular', 'Yolcular dönerken derinliğiyle döner, bacada duvardan duvara parkur yapar; ön yüzleri, şapkaları ve mağaza resimleri yeniden çizildi.'],
    ['Daha Belirgin Oyun', 'Arka plan geri çekildi; yolcu, zemin ve engeller her şehirde daha kolay seçilir.'],
  ],
  pisa: [
    ['On Yeni Dünya', 'Avrupa’da Pisa, Nürnberg ve Cenevre; Amerika’da Houston, Uyuni ve Nazca; Asya’da Bakü, Şian, Kanazawa ve Dunhuang. Hepsi Çok Zor.'],
    ['Altı Yeni Yetenek', 'Tavanda koş, küçülüp fare deliğinden geç, mıknatısla süzül, kendi yankınla kapı aç, dünyayı üç saniye durdur, doğru taşları aklında tut.'],
    ['Yakınlaşan Haritalar', 'Defter haritaları yakınlaşır ve sürüklenir, adlar üst üste binmez. Yatay telefonda da harita var.'],
    ['Yeniden Çizilen Yolcular', 'Yüz, saç ve giysi önden de yandan da aynı özenle çizilir; dönüşler ve koşu daha akıcı.'],
    ['Daha Hızlı Oyun', 'Oyun daha çabuk açılır, kareler daha hafif çizilir; dolu sahnelerde daha az takılır.'],
  ],
  selanik: [
    ['Sahildeki Şemsiye', 'Düşerken zıplamayı basılı tut, rüzgârla uzağa süzül.', 'selanik', 'sehir:selanik'],
    ['Kilit Taşı', 'Yeterince yüksekten düş, taş altında kırılsın.', 'mostar', 'sehir:mostar'],
    ['Dantel İpi', 'İki makaraya değ, arasına kendi köprünü ger.', 'brugge', 'sehir:brugge'],
    ['Taş Yılan', 'Başına bas, yola çıkan gövdesinin üstünde yürü.', 'merida', 'sehir:merida'],
    ['Altın Yük', 'Altın seni ağırlaştırır; ağır kapıyı da yalnız o açar.', 'bogota', 'sehir:bogota'],
    ['Sıcak Hava Balonu', 'Yönü yüksekliğin seçer: alevle yüksel, bırak alçal.', 'albuquerque', 'sehir:albuquerque'],
    ['Okçu Yayı', 'Uçan okun üstüne bin, saplandığı yerden sıçra.', 'paro', 'sehir:paro'],
    ['Vitray Işığı', 'Cam yalnız ışık altında taşır; ışıkla birlikte yürü.', 'siraz', 'sehir:siraz'],
    ['Dublör', 'Yıldıza değ, dublörünle yer değiştir, kapıyı ona tuttur.', 'mumbai', 'sehir:mumbai'],
    ['Mochi Taşı', 'Tavana yapış, hamur gevşemeden sıçra.', 'nara', 'sehir:nara'],
  ],
  oslo: [
    ['Kayak Rayı', 'Rayın başına atla, hız kesmeden boşluğun üstünden kay.', 'oslo', 'sehir:oslo'],
    ['Top Atışı', 'Namluya gir, nişan dönerken doğru anda atıl.', 'valletta', 'sehir:valletta'],
    ['Duran Zaman', 'Sen kıpırdamazsan zaman da akmaz; önce bak, sonra yürü.', 'bern', 'sehir:bern'],
    ['Baloncuk', 'Kaynağın baloncuğuna bin, tam yükselince patlat ve sıçra.', 'karlovyvary', 'sehir:karlovyvary'],
    ['Boyalı Taş', 'Taşıdığın renk, aynı renkteki taşı açar.', 'guanajuato', 'sehir:guanajuato'],
    ['Rüzgâr Gülü', 'Gülü çevir, rüzgâr seni öbür yakaya taşısın.', 'ushuaia', 'sehir:ushuaia'],
    ['Işık Kancası', 'Dash ile kancaya asıl, sapan gibi fırla.', 'sanjose', 'sehir:sanjose'],
    ['Suda Yansıma', 'Yansın seninle yürür; ikiniz de doğru taşa basın.', 'agra', 'sehir:agra'],
    ['Buz Bloğu', 'Bloğu it, kayıp durduğu yer basamağın olur.', 'harbin', 'sehir:harbin'],
    ['Dilek Feneri', 'Alevi taşı, feneri yak ve onunla yüksel.', 'chiangmai', 'sehir:chiangmai'],
  ],
  napoli: [
    ['On Şehir, On Yeni Ruh', 'Avrupa’da Napoli, Dublin ve Valensiya; Amerika’da Los Angeles, Panama ve Montreal; Asya’da Chongqing, Yogyakarta, Tiflis ve Kuala Lumpur. Hepsi Çok Zor.'],
    ['Beş Spor Sınavı', 'Basket at, lobut devir, kaleciyi aşır, masa tenisinde servis karşıla, sek sekte taşlı kareyi atla. Sayıyı tamamlayana kapı açılır.', 'sports', 'amerika'],
    ['Yeni Mekanikler', 'Arkandan çözülen köprü, dönüp fırlatan çubuk, dash ile devrilen sütun ve suyu vanayla yükselen havuz.', 'mechanics', 'avrupa'],
    ['Dans Tuşu', 'Oyunda M’ye ya da dansçı düğmesine bas: disko ışığı yanar, her basışta başka bir dans, kendi müziğiyle. Zeybek ve halay da listede.', 'dance', 'shop'],
    ['Yeniden Çizilen Hareketler', 'Yürüyüş, koşu, zıplayış, uçuş ve dash baştan ele alındı; yüz, kollar ve giysiler her açıdan daha düzgün oturur.', 'motion'],
    ['Önünü Gösteren Kamera', 'Kamera düşülecek yeri ve sıradaki basamağı kadraja alır; ekran dışında kalan zemin ve diken kenarda işaretlenir.', 'camera'],
    ['Her Şehre Boyalı Manzara', '166 şehrin hepsi artık boyalı bir manzaranın önünde. Sokak lambaları, ağaçlar ve tezgâhlar yöresine göre yeniden çizildi.', 'scenery'],
    ['Günlük Kurallar Tazelendi', 'Günlük Meydan Okuma birbirine benzemeyen yeni kurallarla gelir.', 'daily', 'modes'],
  ],
}
