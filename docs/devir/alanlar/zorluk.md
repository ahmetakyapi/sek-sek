# Zorluk eğrisi ve bölüm tasarımı (24 Aralık 2026, commit d520d68)

Kanıt dizini: /tmp/claude-0/s/033278021990/scratchpad/tur/zorluk  (betikler: graf.ts yol grafiği, ozet.py sayı, cukur.ts, bos.ts boş yürüyüş, kor2.ts + kor3.ts kör düşüş, ikiz.ts benzerlik, ilk.ts ilk öğretim, cep.ts pul cebi, ders.ts tabela dersi, bacak.ts bayrak arası, ordu.ts/hedef.ts Ordu kabini)
Eğri: /tmp/claude-0/s/033278021990/scratchpad/tur/zorluk/egri.png · satır satır sayı: /tmp/claude-0/s/033278021990/scratchpad/tur/zorluk/zorluk.tsv

## Yöntem ve sınırı
Çözücü sırası dolu olduğu için (4 iş yeri, yük 35) bütün şehirleri çözücüyle taramadım. Başlangıçtan meydan kapısına en az zahmetli yolu gerçek PHYS sabitleriyle benzeten statik bir grafik kurdum: 166 şehrin 138'inde yol buldu, 28'inde (çoğu ters yerçekimi, mıknatıs, vana gibi yeni mekanikli Çok Zor) bulamadı ("?").
Z = yolda 100 sütuna düşen ağırlıklı yük: %90 üstü atlayış 1, dash 2, duvar sekmesi/tırmanışı 1, zamanlama nesnesi 0,8 (tür başına +0,8), düşman 0,7, ok 0,8, altı ölümcül geçiş 0,5; ayrıca (boss sn - 15) × 0,06. Ağırlıklar benim seçimim: tek şehrin ondalığına değil bloklara bakın. Meydan yolları (kapıdan sonrası) ve boss'un hissi ölçülmedi.

## Eğri
| Blok | Z | harita zamanlama/100 | düşman+ok/100 | yolda çukur/100 | boss sn |
|---|---|---|---|---|---|
| TR 1-7 | 6,1 | 7,8 | 1,50 | 3,35 | 16 |
| TR 8-19 | 8,1 | 9,8 | 1,85 | 3,31 | 24 |
| TR 20-30 | 14,2 | 14,5 | 2,32 | 4,99 | 37 |
| TR 31-39 | 5,9 | 8,8 | 0,80 | 3,01 | 32 |
| TR 40-60 | 5,9 | 8,4 | 0,57 | 2,42 | 33 |
| TR 61-81 | 4,4 | 6,8 | 1,27 | 1,32 | 26 |
| Avrupa 12 eski / Çok Zor | 5,5 / 13,2 | 9,7 / 24,3 | 0,83 / 1,05 | 1,11 / 6,13 | 28 / 29 |
| Amerika 8 eski / Çok Zor | 5,6 / 12,2 | 7,8 / 28,4 | 1,25 / 0,86 | 1,52 / 5,66 | 33 / 28 |
| Asya 8 eski / Çok Zor | 5,4 / 13,1 | 9,2 / 25,3 | 1,24 / 1,08 | 1,26 / 5,60 | 26 / 28 |
Komşu sıçramaları: Bayburt→Rize -12,4 · Amasya→Muğla +11,2 · Budapeşte→Reykjavik +9,7 · Malatya→Çorum +7,9 · Edirne→Kocaeli +7,8 · San Francisco→Chicago +6,9.
Etiket: aynı "Zor" Bitlis 4,8, Tokat 5,1 iken Çorum 18,8. Türkiye'deki Çok Zor'lar (Elazığ 6,2, Ağrı 7,4, Denizli 7,5) dünya Çok Zor'larının yarısı.

## "Düz" sütunu gerçekten boş mu
Karne sütunu tırmanış ve atlayışı da "engelsiz" sayar. Gerçek boş yürüyüş (bos.tsv): Mersin 112 → 27 (basamaklı tepeler, haklı) · Seul 87 → 41 · Yozgat 87 → 23 · Berlin 86 → 31 · Havana 84 → 34 · Meksiko 83 → 36 · Antalya 82 → 45.
Gerçekten boş koşulanlar: San Francisco 269-343 (74 sütun, 12 sn, sf.png) · Iğdır 252-311 (59) · Bolu 247-304 (57) · Varanasi 2-57 (55, ayna bulmacası) · Tokat 104-157 (53) · Antalya 41-86 · Karabük 198-243 (45).
Meksiko'da ayrıca 110-138 ve 152-180 arka arkaya aynı tekne yolculuğu (ikisi 25 sütun su, üstünde hiçbir şey yok).

## Öğretim
Mekanik kartları (tips.ts) ilk karşılaşmayı karşılıyor; tek boşluk yukarı çapraz dash.
Ordu 171,19 → kabin (176-188, satır 15; 5 karo yukarı, altı diken): 18.753 denemede yukarı dash'siz 0 başarı, yukarı dash ile 4 (ordu.ts); çözücü de "zıpla, sonra dash [1,-1]" buldu (hedef.ts). Tabela yalnız "kabine bin" diyor. Yukarı dash yalnız /hakkinda ve Ayarlar'daki "Joystick yönünde" satırında geçiyor.
Tersine, temel dash dersi ("önce kuru çukurda dene, zıpla, havada dash at") 63-81. şehirlerin 11'inde yeniden veriliyor; "bacada duvardan duvara" 31. şehirden sonra 33 şehirde.

## Kör düşüş
379 derin iniş (≥6 karo), 86'sında doğal davranıştan (koşup düşmek, tam zıplamak, düşüp bırakmak) en az biri öldürüyor. Gerçek kamerayla, kenarda 2 sn durunca bile ölüm yeri iPhone yatayda 86'nın 76'sında, masaüstünde 57'sinde kadrajda değil; düşerken çoğunda ~0,4 sn kala görünüyor (kor3-tel.log, kor3-mas.log; "payı -" yazan birkaç satır ölçüm artığı). Ekranda: malatya.png (71,7: 11 karo aşağıdaki diken görünmüyor).
Üçü de ölümcül (tek çıkış havada geri dönmek ya da dash): Ordu 108,12 · Hakkari 236,6 · Yozgat 368,9 · Şırnak 352,6 · Zürih 462,7 · Valensiya 77,5 · Vancouver 500,12 · Şanghay 168,8 · Taipei 512,2 · Kuala Lumpur 202,7. (Bazıları halat ya da tüyle geçilen yer; tek tek oynanmadı.)

## En benzer on çift (fikir + geometri)
1. Hakkari = Şırnak: 90 sütun karosu karosuna yayla parçası (120-209 = 164-253; gizli cep dahil)
2. Hakkari = Siirt: ortası sütunlu altı halat salonu (94-117 = 129-152; ikiz-hakkari-siirt.jpg), tabela metni de çok yakın ("Halattan halata geç")
3. Uşak = Osmaniye: tahta altında dört halat, gölet
4. Yozgat = Osmaniye: aynı dört halat + aynı "dört ayaklı" sekiz (105-172 = 107-174)
5. Kırşehir = Yozgat: aynı dört halat
6. Çankırı = Kırşehir: ritim taşı köprüsü (64-120 = 71-127); biri yaren sazı, biri bozlak
7. Bangkok = Semerkant: plakalı kervan/çarşı parçaları + araç (22 yapı değişimi)
8. New York = Seul: metro/teleferik + tekne parçası
9. Pekin = Jaipur: diken üstünde uçurtma ipi (kosinüs 0,30)
10. Lizbon = Venedik: gelgit havuzu + tekne (0,25)
Ayrıca gizli pul 166 şehrin 98'inde aynı 2 karoluk % cebinde.

## Kontrol noktaları
Bayrak arası her yerde ≤75 (karne). Bacak yükü (bacak.ts): Malatya 100-160 = 12,9 (Orta ortalaması 2,1), İzmir 163-224 = 9,1 (Kolay ortalaması 2,0), New Orleans 314-350 = 11,9, Taipei 293-346 = 11,8.
Baş payı 166/166 OK, tasarım denetimi 166/166 OK (baspayi.log, tasarim.log).

## En zayıf 25 şehir ve tek değişiklik
| # | Şehir | Neden | Tek değişiklik |
|---|---|---|---|
| 1 | Yalova (78.) | Z 0,7, yolda zamanlama 0; 81 şehrin en kolayı sondan dördüncü | 176-196 buhar tepesine iki ters fazlı buhar + çatlak basamak; etiketi Orta |
| 2 | Osmaniye (73.) | dört halat Uşak/Yozgat/Kırşehir kopyası; sekili tepe Yozgat kopyası | 231-252'yi Zorkun'a özgü sıcak hava + kanat geçişine çevir |
| 3 | Yozgat (67.) | 64-83 halat, 107-172 kule kopyası; Z 2,5 | Kerkenes'i kuru çukur yerine plakalı iki kapılı sur yap |
| 4 | Kırşehir (75.) | iki parçası başka şehirde | 290-308 Kesikköprü'yü halat değil çöken kemer taşları yap |
| 5 | Uşak (63.) | 52-70 aynı dört halat | boyahane çilelerini sarkaç halata (ö) çevir |
| 6 | Çankırı (71.) | ritim köprüsü Kırşehir'le aynı | yaren köprüsünü iki katlı (üst A, alt B) yap |
| 7 | Siirt (65.) | altı halat Hakkari'den | Botan'ı gelgitli/dalışlı kanyona çevir (tabela zaten "altından dal" diyor) |
| 8 | Hakkari (61.) | ikizlerin kaynağı; 236,6 kör düşüş | 236-245'e görünür iniş sekisi |
| 9 | Şırnak (81., final) | 164-253 Hakkari'nin aynısı; defterin finali Z 8,8 | Uludere parçasını yeniden yaz: önceki 80 şehirden üç mekaniği bağlayan final parçası |
| 10 | Sakarya (62.) | Z 2,8, %65 boş yürüyüş | longoz yüzen adalarına akıntı bandı ekle |
| 11 | Aksaray (60.) | 52-90 boş | 60-80 arasına peribacası bacası |
| 12 | Meksiko | iki aynı tekne yolculuğu, %71 boş | ikinci tekneye alçak köprüler (zıpla/eğil ritmi) |
| 13 | San Francisco | 269-343 74 sütun boş; bölümün görsel doruğu | sis düdüğü ritmini 285-330'a taşı |
| 14 | Semerkant | 234-347 arası 115 sütun tehlikesiz, etiket Zor | 330-385 kervana ters fazlı iki tokmak |
| 15 | Elazığ (44.) | Çok Zor ama Z 6,2, düşman 0 | etiketi Zor yap |
| 16 | Ağrı (35.) | Çok Zor ama Z 7,4; boss 64 sn (şehrin yarısı) | boss canını/turunu kısalt, 45 sn altı |
| 17 | Denizli (38.) | Çok Zor ama Z 7,5 | etiketi Zor yap |
| 18 | Rio | Z 2,9, dört uzun rampa | 80-111 yokuşuna Sambadrom ritim basamağı |
| 19 | Iğdır (72.) | 252-311 boş, boss 54 sn | buz parçasını 262'den başlat |
| 20 | Bolu (54.) | 247-304 boş koridor, sonra beş tokmak | bir tokmağı 262'ye öğretme olarak çek |
| 21 | Tokat (37.) | tokmaklı salonda tokmaklar tavanda, altı boş 53 sütun; Zor ama Z 5,1 | tokmakların altına çatlak taş |
| 22 | Karabük (41.) | 198-243 boş; Çok Zor | ritim taşı dersini 225'e çek |
| 23 | Muş (76.) | Zor ama Z 5,0; yolda tek zamanlama | 128-135 kanat halkasını iki aşamalı yap |
| 24 | Bitlis (34.) | Zor ama Z 4,8; yolda zamanlama 0 | mezar taşı dizisine iki çatlak taş |
| 25 | Ordu (22.) | kabine binişi öğretilmemiş yukarı dash ister | kabin öncesi basamak + tabela + tuş işareti |

## Neye güvenilmeli, neye güvenilmemeli
- Tek değişiklik sütunu öneridir; hiçbiri haritada denenmedi. Bazı satırlar (Bolu, Tokat boş yürüyüşü) tokmakların yere inip inmediği oynanmadan okundu.
- Ordu araması sınırlı makro aramadır (170-175 arası kalkış, belirli tuş süreleri); Erzurum, Muğla, Valensiya, Montreal'deki yukarı dash yalnız grafikten geliyor.
- Kör düşüş: kamera betikle ölçüldü, iPhone görüş alanı 440x203 dünya pikseli varsayıldı; oyunda yalnız Malatya 71,7 ekran görüntüsüyle görüldü. 86 yerin çoğunda üç davranıştan yalnız biri öldürüyor.
- Çözücüyle süre ölçümü ve insan denemesi yok. 28 yeni şehirde Z yok.
