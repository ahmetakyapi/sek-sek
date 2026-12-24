# On şehir, on yeni mekanik (24 Aralık 2026 isteği; yayından sonra başlar)

İlke: her şehrin oyunda hiç olmayan TEK ana fikri var; parçalar o fikri önce güvenli öğretir, sonra var olan iki mekanikle bağlar.
Zorluk düşünmeden ve zamanlamadan gelir; yeni mekaniklerin çoğu hızı kesmez, akış verir. Hepsi Çok Zor + 12. madde (en az 6 parça).

| # | Şehir | Defter | Yeni mekanik | Kural (kesin ölçü mekanikte) | Oyuncuya sorduğu | Dünya/oyuncu durumu | Boss fikri |
|---|---|---|---|---|---|---|---|
| 1 | Oslo | avrupa | Kayak rayı | kavisli raya inen kayar, inişte hızlanır, çıkışta yavaşlar; zıplayınca teğet hızla uçar | nerede bırakmalı? | oyuncu: hangi ray, yol üstündeki yer, hız | Troll / kızak |
| 2 | Valletta | avrupa | Top namlusu | içine giren bekler, namlu saatle döner, zıplayınca noktalı çizgi boyunca düz uçar | hangi açıda, hangi toptan hangisine? | oyuncu: namlu no; açı saatten | Selam Topu değil (Edinburgh'da var): Liman Gözü (luzzu teknesi) |
| 3 | Bern | avrupa | İzafiyet saati | bölgede dünya yalnız sen hareket edince akar | durup düşün, kaç adımda? | saat zaten durumda | Zytglogge Ayısı |
| 4 | Karlovy Vary | avrupa | Baloncuk | içine giren yavaşça yükselir, yönlendirir; dikende patlar, zıplayınca patlatıp sıçrar | ne zaman patlatmalı? | oyuncu: balonda, kalan ömür | Buhar/porselen fincan |
| 5 | Guanajuato | amerika | Boya karışımı | iki boya karışır (3 bit), kapı yalnız kendi rengini geçirir, su yıkar | hangi sırayla boyanmalı? | oyuncu: 3 bit renk | Mumya değil (korku): Alebrije var; Boyacı Kurbağa |
| 6 | Ushuaia | amerika | Rüzgâr gülü | değince esen yön değişir: durgun, sağ, sol; yelkenli taşları ve zıplayışı iter | rüzgârı önce hangi yöne kurmalı? | dünya: 3 değer | Fener kulesi / penguen değil düşman çakışması bak |
| 7 | San José (Kosta Rika) | amerika | Kanca halkası | menzildeyken dash, halkaya çeker ve öteye savurur | hangi halka, hangi yön, yere değmeden kaç tane? | hedef halka, kısa süre | Tukan / öküz arabası çarkı |
| 8 | Agra | asya | Yansı taşları | gerçek taş suda görünür, sahte taşın yansısı yoktur | yukarıya mı suya mı bakıyorsun? | yok (yalnız çizim + sahte karo) | Mermer kakma fil |
| 9 | Harbin | asya | Kayan buz bloğu | dash ile itilen blok engele dek kayar; çukuru doldurur, basamak olur | hangi yönden, hangi sırayla? yanlışsa geri kurma taşı | dünya: blok yerleri | Buz ejderi (Harbin'e özgü: fener ejderi) |
| 10 | Chiang Mai | asya | Dilek feneri | ateşi al, sönmeden fenere taşı; yanan fener yükselir ve taşır | ateş yetecek mi, hangisini önce yakmalı? | oyuncu: ateş süresi; dünya: yanan fener | Fener fili değil (Agra ile çakışır): Naga var; Lanna kuşu |

## Çakışma denetimi (iskeletten önce)
- Boss türleri, düşman ve dost hayvanlarla ve öteki şehirlerin boss'larıyla çakışmasın (`game/boss.ts`).
- Edinburgh'da top, Krakov/Pekin'de ejder, Uyuni'de yansı teması var: yalnız ad benzer, kural farklı olmalı.
- `fizik-esit` eski 166 şehirde FARK vermemeli: yeni kod yalnız yeni karo varken çalışır.

## Sıra
1. Mekanik çekirdeği (tek yazar: `sim.ts`, çözücü), saf mantık ayrı dosyada, çizim ayrı dosyada; her biri test + düzenleyici + ipucu + ses + kural.
2. `new-city.ts --toplu`, boss kayıtları. 3. En çok 3 tasarımcı birden, çizer ayrı. 4. sehir-hizli, verify-all, ekranda oynatma ve puan.
