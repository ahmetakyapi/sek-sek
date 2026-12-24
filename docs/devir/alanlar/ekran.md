# Tur 1 · Dokunmatik kontrol ve ekran uyumu

Sürüm: d520d68, üretim derlemesi http://localhost:3200. Ölçümler başsız Chromium'da; güvenli alan CDP `Emulation.setSafeAreaInsetsOverride`,
dokunma `Input.dispatchTouchEvent` ile benzetildi. Gerçek iPhone'da hiçbir şey denenmedi. Makine yükü 40-60 idi: mutlak süre verilmedi,
adım sayısı, oran ve piksel verildi. Bütün betikler ve görüntüler `/tmp/claude-0/s/033278021990/scratchpad/tur/ekran/` altında.
Kısaltma: `goruntu/` ve `tur1/` o klasörün alt klasörleridir.

## Puan: 7,3 / 10

Dokunmatik çekirdek sağlam: üç parmak, kayma, iptal, uzun basış, kıstırma ve arka plana gidip dönme oyunu bozmuyor; tuşlar on dört
boyun hepsinde güvenli alanın içinde. Puanı düşüren, öncelikli cihazda (16 Pro Max yatay) her oyuncunun göreceği dört şey:
boss dövüşünde boss'un tuşların altında durması, Şehirler listesinin sağdan kesilmesi, iki katmanın çentiğin altına girmesi ve
3-2-1 sayımında konan başparmağın ölü kalması. Celeste, Alto ve Rayman'ın telefon sürümlerinde bunların hiçbiri görülmez.

## 1. Denenenler ve sonuçları

| Deneme | Betik | Sonuç |
|---|---|---|
| Tuş yeri ve boyu, 14 boy (iPhone yatay/dikey, Safari, SE, mini, iPad) | `kontrol-boy.cjs` | Hepsi güvenli alanın içinde, tuşlar arası boşluk 7-17 px, taşma yok |
| 16 Pro Max başparmak mesafesi | hesap (0,166 mm/pt) | ZIPLA 13,9 mm, merkezi sağ kenardan 17 mm, alttan 12 mm; DASH 12,6 mm, sağdan 32 mm: başparmak yayında |
| Yön + ZIPLA + DASH iki ve üç parmak | `dokun.cjs` | zıplama 1, dash 1, yön 0 adım düştü; bırakınca hepsi 0 |
| ZIPLA'dan DASH'a kaldırmadan kayma | `dokun.cjs` | zıplama 1, dash 1 |
| touchcancel (sistem hareketi) | `dokun.cjs` | yön ve zıplama 0'a döndü, takılı tuş yok |
| 10 hızlı vuruş, tek parmak | `dokun.cjs` | 10 zıplama, ölçek 1 |
| Üst üste binen iki parmakla ZIPLA | `dokun2.cjs` | 8 vuruş, 1 zıplama (klavyede 8, ayrık dokunuşta 8): HATA |
| Uzun basış 900 ms (tuval, çember, ZIPLA, üst şerit, Menü) | `dokun2.cjs` | bağlam menüsü yok, seçim yok |
| Oyunda kıstırma ve çift dokunma, Safari gibi (meta yok sayılır) | `kistir-oyun.cjs` | ölçek 1 kaldı; olumlu kontrol (bütün sayfa auto) 2,49 oldu, yani düzenek yakınlaştırabiliyor |
| Menüde kıstırıp oyuna girme, WebKit kuralıyla | `tuzak3.cjs` | ölçek 4,29; oyunda geri küçülmedi; çember, ZIPLA, DASH, Menü ekran dışı: HATA (Safari) |
| Sekmeyi gizle, odağı al, geri dön | `yasam.cjs` | Mola açıldı, süre dondu (3,35), ses durdu ve döndü, takılı tuş yok |
| Oyunda döndürme 956x440, 440x894, geri | `yasam.cjs` | tuval ve tuşlar yeni boya oturdu; Mola açılmadı, süre aktı (4,54 → 6,09) |
| Pencereyi küçültme 700x300, 480x320, 320x240, geri | `yasam.cjs` | ekran oyunda kaldı, tuval uydu |
| Ana ekran uygulaması kısa başlarsa (378), sonra 440 | `kisa.cjs` | kök, tuval ve tuş katmanı her adımda görünür alanın altına eşit |
| 3-2-1 sırasında basılı tutma | `sayim.cjs` | çember 135 adımda 0 sağ, 0 px; klavye 48/48, 35 px: HATA |
| Boss arenası, bot dövüşü + gerçek kamera, 19 şehir | `ortme-boss.mts` | 12 şehirde boss dövüşün en az dörtte birinde bir tuşun altında: HATA |
| Aynı şey tarayıcıda (İstanbul, Edirne, Ankara) | `boss.cjs` | Ankara: boss DASH'in altında %84, ZIPLA'nın altında %77 |
| Ana yolda tuş yolcuyu ya da dikeni örtüyor mu, 5 şehir | `ortme.mts`, `ortme-diken.mts` | yolcu karelerin %0,4-1,8'i, 6 karo yakındaki diken %0-5,7'si: sorun yok |
| 72 ekran durumu, 956x440 ve 956x340 (144 ölçüm), güvenli alanla | `tara.cjs`, `partiler.sh` | sayfa hatası yok, taşma yalnız Hakkında'da 6 px; güvenli alanı aşan iki katman ve konuşma yanıtları (aşağıda). Yük yüzünden dükkân, defter ve düello durumlarında ilk tık 9 sn'yi aştı: o dükkân ölçümlerinin 956x440 olanı eksik |
| Önerilen üç stil düzeltmesi, açık sayfaya eklenerek | `duzeltme-dene.cjs` | liste %79 → %99; yenilik notu ve çekmece güvenli alana girdi |
| Şehirler listesi, 7 cihaz | `liste.cjs` | çentikli yatay telefonda satırın %79-89'u görünüyor: HATA |
| Ses kesintisi (telefon, Siri) benzetimi | `ses.cjs`, `yasam.cjs` | `interrupted` hiç ele alınmıyor; `suspended` ancak yeni şehir başlayınca açılıyor: HATA |
| Oyun kolu ve klavye | `kol.cjs` | kol çalışıyor, ekran tuşları sönmüyor |
| İlk açılış, öğretici | `ilk.cjs` | tuşlar ve ipucu doğru yerde, taşma yok |
| `scripts/verify-viewport.cjs` | proje aracı | ilk üç ölçü TAMAM, sonra makinenin belleği dolunca Chromium öldürüldü (oom-kill, oyunun hatası değil); tamamlanmadı |

## 2. Bulgular

### kadraj-1 · orta · Boss dövüşünde boss ve yolcu tuşların altında kalıyor
- Kim, nerede: yatay telefonda herkes, her şehrin boss'u.
- Ölçü: 166 arenanın hepsinde zemin 440 px'lik ekranda y=374 (`arena.mts`); ZIPLA'nın üstü 327, DASH'in 343, çemberin 319. 19 şehirlik
  örnekte boss gövdesi bir tuş dairesine dövüşün ortanca %28'inde değiyor; 12 şehirde en az %25: Ankara 90, Lizbon 66, Çanakkale 64,
  New York 57, Aydın 47, Bayburt 46, Bolu 35, Mardin 33, Edirne 30, Montreal 28, Kanazawa 27, Yalova 26. Yolcu ortanca %8, Yalova'da %29.
  Bot kaydı tarayıcıyla tutuyor (Ankara 90/84, Edirne 28/21, İstanbul 1/0-2).
- Görüntü: `goruntu/boss-ankara-2.png` (boss ZIPLA ile DASH'in arkasında), `goruntu/boss-ankara-1.png`.
- Kök neden: `game/camera.ts:976` boss kadrajında zemin çizgisi `anchor + 0.11` = 0,845. Ana yolda çizgi 0,735 = 323 px, yani tuşların
  hemen üstü. Harita kırpması engel değil: arenanın altında 4 satır dolgu var, izin verilen çizgi 314 px (`hedef.mts`).
- Düzeltme: dokunmatik tuşlar görünürken boss kadrajı da 0,735 çizgisini kullansın. Fizik değişmez.
- Deneme: aynı dövüş kaydı 24 dünya px (1,5 karo) yukarı kadrajla: altı şehirde (Ankara, Çanakkale, Lizbon, New York, Aydın, Yalova)
  boss örtüşmesi %0; yolcu %0-3,8 (Yalova 14). `ortme-boss2.mts`.
- Not: kullanıcı 19 ve 20 Aralık'ta "yer çok göze geliyor" demişti; 0,735 onun ana yol için onayladığı çizgi, yeni bir oran değil.

### ekran-1 · orta · Şehirler listesi çentikli iPhone'da sağdan kesik
- 16 Pro Max ve 16 Pro'da satırın 236 px'inin 187'si, 15/16'da 193, 13 mini'de 211 görünüyor; madalya ve süre panelin dışında
  (`liste.cjs`, `goruntu/sehirler-kesik-956.png`). Safari 372'de %99, güvenli alan verilmeden %99: denetim aracı bu yüzden görmemiş.
- Kök neden: `components/Game.tsx:4041` `calc(100vw-372px)` güvenli alanı (sol + sağ 124 px) saymıyor; harita 584 px kalıyor, listenin en az
  240 px'lik sütunu panelden taşıp kesiliyor.
- Düzeltme: hesaptan `env(safe-area-inset-left)` ve `env(safe-area-inset-right)` da çıkarılsın.
- Deneme (`duzeltme-dene.cjs`, stil açık sayfaya eklendi): 16 Pro Max 187/236 → 306/308, 15/16 193 → 306, 13 mini 211 → 306; SE değişmedi
  (`goruntu/duzeltme-liste.png`). Harita küçülünce panelin altı ve üstü ~75 px boş kalıyor: liste sütunu bu boyu kullanabilir.

### ekran-2 · orta · Yenilik notu ve yolcu çekmecesi çentiğin altına giriyor
- "Yolda Neler Değişti" güncellemeden sonraki ilk ekran: yazı x=22-35'te başlıyor (güvenli alan 62), kapatma düğmesi y 390-430
  (güvenli alt 419). `tur1/guncelleme-notu-promax.png`.
- Skor Tablosu yolcu çekmecesi: Geri 942'ye dek (güvenli sağ 894), "Hayaletiyle Yarış" 940, süre 930, Pul kartı Dinamik Ada'nın
  y aralığında. `tur1/skorlar-yolcu-promax.png`.
- Kök neden: `components/NewsSheet.tsx:61` + `components/NewsSheet.module.css:125`, `app/globals.css:3726` güvenli alanı kullanmıyor.
  Diğer `fixed` katmanlara kodda bakıldı: Overlay, başlık sahnesi, Nasıl Oynanır ve yeni yolcu ölçümde temiz; düzenleyicinin tuş yardımı
  (`components/Editor.tsx:2464`) ölçülmedi.
- Deneme: not kâğıdı 8..948 → 62..894, düğmesi 384-424 → 371-411; çekmecenin Geri düğmesi 942 → 880
  (`goruntu/duzeltme-not.png`, `goruntu/duzeltme-cekmece.png`).

### dokunma-2 · orta · 3-2-1 sayımında konan başparmak oyun başlayınca ölü
- Çember basılı: 135 adım, 0 sağ, 0 px. ZIPLA basılı: 0. Klavye: 48/48, 35 px. Oyun başladıktan sonra basınca 106/133, 63 px (`sayim.cjs`).
- Kök neden: `components/Game.tsx:3685` tuşlar yalnız oyun ekranında kurulu; sayım sırasında (4342) DOM'da yok, basış kimseye gitmiyor.
- Sayımın yazısı telefonda da "Hazır Ol · Esc: Molaya Dön"; dokunarak dönmenin yolu yok (`tur1/mola-sayim-promax.png`).

### dokunma-1 · orta · Bir parmak dururken ikinci parmak sayılmıyor
- ZIPLA: üst üste binen 8 vuruş 1 zıplama; sağ yarıda duran bir parmak ya da avuç varken 4 vuruş 1 zıplama. Sol yarıda duran parmak
  çemberi kilitliyor: ikinci başparmak 0 adım (`dokun2.cjs`).
- Kök neden: `components/TouchControls.tsx:102` yalnız ilk parmakta `pressJump`; `:141` ikinci parmağı yok sayıyor.

### ekran-3 · orta, yalnız Safari · Menüde kıstırınca oyun büyütülmüş açılıyor ve geri küçülmüyor
- `tuzak3.cjs`: şehir kartında kıstırma 4,29 kat; Başla'dan sonra 4,29; oyunda küçültme 4,29; çember, ZIPLA, DASH ve Menü ekran dışı
  (`goruntu/kistir-oyun.png`). WebKit kuralı elle benzetildi (kaydırılabilir kap `touch-action` zincirini sıfırlar): gerçek Safari'de denenmedi.
- Kök neden: `app/globals.css:5117` `.city-intro` kayan kap ama `touch-action` yok; hesap ekranı, Modlar sol sütunu ve hikâye konuşması da öyle.
- iPhone uygulamasında yok: Capacitor yakınlaştırmayı kapatıyor.

### ses-1 · orta, gerçek cihaz ister · Kesintiden sonra ses geri gelmeyebiliyor
- `ses.cjs`: durum `interrupted` iken zıplama, Mola, Devam, bölümü baştan başlatma: 0 `resume` çağrısı; `unlock()` bile çağırmıyor.
  `suspended` iken yalnız `unlock()` açıyor, o da şehir başlarken çağrılıyor.
- Kök neden: `game/audio.ts:322` yalnız `suspended`; `components/Game.tsx:1101-1103` dinleyici `{ once: true }`.

### ekran-4 · düşük · Oyunda döndürünce Mola açılmıyor
- Süre 4,54 → 4,84 → 6,09 aktı, dokunuş kesildi. iPhone uygulaması yatay kilitli; Safari, ana ekran uygulaması ve iPad'de yaşanır.

### dokunma-3 · düşük · DASH'e basan başparmak kayınca istenmeden zıplıyor
- Merkezinden ~46-50 px kayınca dört yönde de zıplama geliyor ve yerdeki dash'i kesiyor (`dokun.cjs`; `TouchControls.tsx:122`, `game/sim.ts:3730`).

### dokunma-7 · düşük · Çember ekranın en altında açılınca aşağı çekilemiyor
- y=434'te basınca halka 384-484 arasında, ekran 440'ta bitiyor.

### dokunma-4 · düşük · Oyun kolu ya da klavye kullanılırken ekran tuşları duruyor
- `kol.cjs`, `goruntu/kol-ile-oyun.png`; `components/Game.tsx:3090`.

### uygulama-1 · orta/düşük · denenmedi, yalnız kod
- `ios/App/App/SceneDelegate.swift:11` düz `CAPBridgeViewController`: alt kenar hareketi ertelenmiyor, ana ekran çubuğu gizlenmiyor;
  çember ve zıplama alanı alt kenara dek iniyor. `appStateChange` dinlenmiyor: Denetim Merkezi açılınca Mola gelmeyebilir.

### ekran-5 · düşük · Hikâye konuşmasının yanıtları küçük ve alt çubukta
- Yanıtlar 28 px; ikinci sıra y 399-426, güvenli alt 419 (`tur1/hikaye-konus-promax.png`).

### dokunma-5 · düşük · Küçük hedefler
- 44 px altında: Mücadeleler sekmeleri 24, Ayarlar satırları 34-35, anahtar 44x30, kaydırıcı 22, başlık kutucukları 38, bölüm sonu
  sekmeleri 36, durak noktaları 35x30, tuş atama çarpısı 26x24, Oyna (Turnuva, Etkinlik) 28-32, sıralamadaki adlar 18.
  Türkiye haritasında üst üste binen iğne: 440'ta 10, 340'ta 25; yandaki liste asıl yol.

### ekran-6 · düşük · Ufak taşma ve kesikler
- Hakkında 440'ta 6 px taşıyor (45 yerde `100dvh - 32px`, altlık güvenli alanla 37); şehir kartı 340'ta 4 px, karakter 5 px kayıyor;
  Yol Defteri > Profil'de "Eksik 80" sayısı yarım (`goruntu/kirp-defter.png`).

### kadraj-2 · düşük · Bölüm başında yolcu çentik bandında
- 166 şehrin 49'unda gövde ortası x<62; 15/16'da Kocaeli, Sinop, Ordu, Bayburt'ta gövdenin %32'si adanın altına denk geliyor (`centik.mts`).

### metin-1 · düşük · Telefonda klavye sözü
- Sayımda "Esc", fotoğraf kipinde "ok tuşlarını kullan" (`components/PhotoMode.tsx:71`).

### İyileştirmeler
- dokunma-6: çember açıları eşit değil: düz sağ 30 dereceye, çapraz 35-70, düz yukarı 75'ten sonra. Yukarı dash zor tutuyor; 45'er derece dilim önerilir.
- ekran-7: bölüm sonunda sol sütunun altında ~250x140 px boş, sağ sütun 487/278 kayıyor ve Madalya satırı kesiliyor (`tur1/bolum-sonu-promax.png`).
- denetim-1: `scripts/audit-menus.cjs` 956x440 ve güvenli alan bilmiyor: ekran-1 ve ekran-2 bu yüzden görülmedi. `verify-viewport.cjs`
  `ios-kisa` hâlâ kökün 393'e uzamasını bekliyor; 20 Aralık'ta `lib/appHeight.ts` bilerek görünür alana indi.

## 3. Yalnız gerçek iPhone'da anlaşılacaklar
- Alttan yukarı kaydırma ve ana ekran çubuğu: çember ve ZIPLA kullanırken uygulama küçülüyor mu, çubuk oyunda sönüyor mu.
- Safari'de sol kenardan geri kaydırma: çemberi sola iterken sayfa geri gidiyor mu.
- Safari'de menüde kıstırıp Başla'ya basmak (ekran-3) ve ana ekran uygulamasında aynısı.
- Telefon araması, Siri, alarm ve kulaklık çıkarmadan sonra müzik ve efekt geri geliyor mu (ses-1).
- Denetim Merkezi ve bildirim perdesi inince oyun Mola'ya geçiyor mu.
- Safari yatayda araç çubuğu açılıp kapanınca ve döndürmeden sonra altta boş bant kalıyor mu.
- Hesap formunda ekran klavyesi yatayda yazılan alanı ve düğmeyi örtüyor mu (uygulamada klavye eklentisi yok, kaydırma kapalı).
- Dinamik Ada sağda ve solda iken yenilik notu, yolcu çekmecesi ve bölüm başındaki yolcu.
- Gerçek başparmakla DASH'e uzanma, ZIPLA'dan DASH'a kayma ve boss dövüşünde parmağın altında kalan alan.
- Titreşimin gücü ve gecikmesi.
- Oyun kolu takılıyken ekran tuşları ve Menü düğmesi.
- Telefonu 180 derece çevirince (kamera solda, sağda) tuşların yeri.

## 4. Yan etkiler
Depo ağacında değişiklik yok (`git status` boş, d520d68). `scripts/kos.mjs` kendi gereği `node_modules/.cache/seksek-kos` altına geçici paket yazıp sildi.
Bir kez `verify-viewport` koşusunda makinenin belleği doldu ve çekirdek Chromium'u öldürdü; sunucu ve başka işler sürdü.
