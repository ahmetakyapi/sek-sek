# Oynanış hissi · tur raporu

Sürüm: /home/user/sek-sek-tur, d520d68 (salt okundu, `git status` boş). Üretim derlemesi http://localhost:3200.
Bütün betikler `/tmp/claude-0/s/033278021990/scratchpad/tur/his/b/`, çıktılar `/tmp/claude-0/s/033278021990/scratchpad/tur/his/*.txt`,
görüntüler `/tmp/claude-0/s/033278021990/scratchpad/tur/his/g/`, denenmiş yamalar `/tmp/claude-0/s/033278021990/scratchpad/tur/his/yama/`.

## Puan: 8,3 / 10

Temel hareket (hızlanma, durma, dönme, zıplama, affetme payları, basıştan görüntüye gecikme) Celeste'in sayılarıyla aynı yerde ya da
daha affedici. Puanı düşüren, sabitler değil sabitlerin çevresi: dash yönünün tek adımda okunması, ölümden sonra telefonda
geçilemeyen bekleme, alçak tavanda taşın içine giren baş, telefonda kenardan görünmeyen derin düşüş, birlikte basılan sol ve sağ.
Kritik bulgu yok. Aşağıdaki önerilerin hiçbiri fizik sabitini değiştirmez (biri hariç, o da şimdi önerilmiyor).

## Nasıl ölçüldü

- Sayılar yükten bağımsızdır: Node ölçümleri fizik adımıyla (1/120 sn), tarayıcı ölçümleri elle ilerletilen sanal saatle
  (`b/ortak.cjs`: requestAnimationFrame ve performance.now betikten ilerler) alındı. Makine yükü 28-58 arasındaydı.
- Celeste sayıları yayımlanmış `Player.cs` kaynağındaki sabitlerden 60 Hz'de yeniden koşuldu (`b/celeste.mjs`, `ref/Player.cs`).
  Girdi tamponu (0,08 sn) o dosyada yoktur: genel bilgi, doğrulanmadı.
- Prototipler motorun ayrı bir kopyasında (`k/`) denendi; depoya dokunulmadı.

## Sayılar

Karo: bizde 16 px, Celeste'te 8 px.

| Ölçü | Bizde | Celeste | Yorum |
|---|---|---|---|
| Durarak tam hıza | 108 ms | 100 ms | aynı |
| Tam hızdan durma | 83 ms, 3,8 px | 100 ms, 3,3 px | aynı |
| Yerde ters dönüş | sıfıra 108, tam ters 217 ms; taşma 4,9 px | 100 / 183 ms | aynı |
| Havada ters dönüş | 150 / 300 ms; taşma 6,9 px | 150 / 283 ms | aynı |
| Havada yönü bırakınca | 333 ms, 16,3 px (1,0 karo) | 150 ms, 5,5 px (0,7 karo) | bizde daha kaygan |
| Dokunup bırakma (1 kare) | 1,72 karo | 0,88 karo | kısa zıplama bizde yüksek |
| Tam zıplama | 3,19 karo, 650 ms havada, 4,06 karo ileri | 3,56 karo, 683 ms, 7,7 karo | |
| En kısa / en uzun zıplama | 0,54 | 0,25 | bizde ayar aralığı dar |
| Tepede süzülme (tepeye 2 px) | 125 ms | 133 ms (1 px) | aynı |
| En yüksek düşüş hızı | 18,75 karo/sn | 20 karo/sn | aynı |
| Kenardan geç zıplama | 108 ms | 100 ms | aynı |
| Erken basılan zıplama | 150 ms | 80 ms (doğrulanmadı) | bizde daha affedici |
| Duvardan ayrıldıktan sonra sekme | 117 ms | - | affedici |
| Baca: 142 ms ve üstü aralıkla basış | hepsi aynı adımda seker | - | yutmuyor; 83 ms aralıkta 8 basışın 6'sı |
| Dash | 2,5 karo; 300 ms'de bir; bekleme sırasında 200 ms erken basış tutulur | - | yutmuyor |
| Yerde dash'ten 8-133 ms sonra zıplama | aynı adımda | aynı adımda (SuperJump) | aynı |
| Dash ile zıplama aynı adımda | zıplama dash'in sonunu bekler (150 ms) | hemen (SuperJump) | bilinçli karar (`cutDash`), dash yolu korunuyor |
| Köşe payı | baş 4 px, kenar 3 px, dash'te basamak 5 px | benzer | iyi |
| İnişte hız kaybı | yok (100 → 100 px/sn) | yok | iyi |
| Ekranı geçme (telefon) | 4,7 sn | 3,6 sn | bizde ağır |
| Ölümden doğuşa / tam hıza | 700 / 817 ms | - | bkz. his-2 |

Kaynaklar: `egri.txt`, `celeste.txt`, `basis.txt`, `basis2.txt`, `inis.txt`, `dokun.txt`, `olum-istanbul.txt`.
`basis.txt` 5. bölüm ile `basis2.txt` 10. bölümün son satırı, 11. bölümün ikinci satırı ve 12. bölüm hatalı kurulmuş denemelerdir; kullanılmadı.

### Basıştan ilk görünen harekete

| | 60 Hz | 120 Hz |
|---|---|---|
| Zıplama, dash, dönüş, durma (klavye) | 1. kare | 1. kare |
| Koşmaya başlama (≥1 px) | 2. kare (yön ve poz 1. karede) | 3. kare = 25 ms (poz 2. karede) |
| Zıplama düğmesi (dokunma) | 1. kare, 5,1 px | tarayıcıda denenmedi |

`gecikme.txt`, `dokun.txt`, `dokun-gecikme.cjs`; kare kare görüntüler `g/gecikme-*.jpg`. Bu, oyunun payıdır; ekranın ve dokunma
yüzeyinin payı ancak iPhone'da ölçülür. 120 Hz dokunma denemesi bellek yetmediği için yarıda kaldı (tarayıcı çöktü); aynı
`InputManager.sample` yolundan geçtiği için 1. kare beklenir ama ölçülmedi.

## Bulgular

### his-1 (orta) Dash yönü tek adımda okunuyor: geç gelen yön dash'i ters tarafa atıyor
- Yer: `game/sim.ts:3982-4001` (dash başlangıcı), girdi `game/input.ts:261`.
- Klavye: sağa bakarken dash'ten 9 ms sonra basılan sol, yolcuyu 48 px SAĞA atıyor; 9-50 ms geç gelen yukarı hiç yükseltmiyor (`dashgec.txt`).
  Yön ve dash'i "aynı anda" basan oyuncuda (parmak sapması varsayımı σ 15 / 25 ms, 60 Hz, 400 deneme) ters giden dash %30 / %37.
- Telefon (gerçek bileşen, gerçek dokunma, `dokun-dash.txt`): sol başparmak çubuğu sola iterken DASH aynı karede basılırsa her hızda
  43-44 px sağa gidiyor; doğru gitmesi için DASH'in 17-33 ms sonra basılması gerekiyor (yön 11 css px kaymadan sayılmıyor).
- Kaynak: Celeste dash'te oyunu 0,05 sn dondurur (`Player.cs:3449`), yönü bir kare daha sonra okur (`3550-3552`): geç gelen yön yakalanır.
- Prototip: `yama/dash-yonu-ve-son-basilan.patch`. `Input.aim` yalnız `InputManager.sample` tarafından, yeni bir yön basıldığında
  yazılır; dash'in ilk 50 ms'inde gelirse yönü düzeltir. Ters yöne dönerse dash baştan sayılır, aynı yana kıvrılırsa kalan yolunu gider.
  Sonuç: 9-50 ms geç gelen sol −45…−32 px (doğru yön), yukarı 21-28 px yükseliş; "aynı anda" basan oyuncuda ters dash %0,3 / %0,8.
  Telefonda 300-1200 px/sn başparmak hızında aynı karede basış −39…−52 px (`dokun-dash-prototip.txt`).
- Motor bozulmuyor: alan verilmeyince 28 şehir, 575 koşu × 900 adım bire bir aynı (`esit.txt`). Çözücü, botlar, altın süreler ve
  hayaletler (konum kaydı) etkilenmez.
- Uygularken: `components/Game.tsx:709` `rest` içinde `aim` silinir; `components/Coop.tsx:653`, `components/Race.tsx:254`,
  `components/EditorPlay.tsx:88` de aynı; Ters Tuşlar kuralı (`Game.tsx:706`) `aim[0]` işaretini de çevirir. Prototip tip denetiminden geçirilmedi.

### his-2 (orta) Ölünce 0,7 sn bekleme telefonda ve oyun kolunda geçilemiyor
- Yer: `game/sim.ts:5535` (`deadTimer` 0,7), `components/Game.tsx:697-711`, kestirme yalnız klavyede R (`game/input.ts:177`).
- Gerçek oyunda: ölüm → doğuş 42 kare (700 ms) → ilk adım 750 ms → tam hız 817 ms. Bu sürede zıplama tuşuna basmak hiçbir şey yapmıyor.
  R ile (10. karede) doğuş 167 ms, tam hız 267 ms (`olum-istanbul.txt`, `g/olum-*.jpg`).
- Koşu süresi ölüyken de işliyor (`game/sim.ts:3146`): klavyede R bilen, telefondakinden ölüm başına yarım saniye önde.
- Düzeltme: ölümden 0,25 sn sonra gelen yeni zıplama ya da dash basışı `bayragaDon()` çağırsın (`Game.tsx:1352`). Kural hazır:
  ölüyken hak yemez, ölümü ikinci kez saymaz, bayraksız kiplerde kendisi döner. Basış tüketilir, doğar doğmaz zıplatmaz. Eşli oyunda yok.
  Beklenen: basışa bağlı olarak tam hıza ~370 ms (hesap: 250 + 117).

### his-3 (orta) Alçak tavanda yolcunun başı taşın içine giriyor
- Yer: `game/render.ts:12389-12393`; ölçüyü bilen `headFit` (`12486`) yalnız yerçekimi dönerken kullanılıyor.
- Çarpışma kutusu 14 px, çizim 31 px: zıplayınca baş taşın önünde 17 px'e dek çiziliyor. Gerçek çözücü yollarında havadaki sürenin
  payı: Nevşehir %19,5 (36 zıplayış), Edinburgh %4,2, Kırklareli %1,9, Kanazawa %1,6, Oaxaca %1,3 (`tavan.txt`). Alçak tavanlı
  duruş hücresi: Nevşehir %34, Panama %23, Çorum ve Nürnberg %16, Adıyaman ve Tiflis %15 (`tavan-hepsi.txt`, 166 şehir).
- Görüntü: `g/tavan-nevsehir.jpg`. Aynı şikâyet baş aşağı çizim için kayıtlı (`.claude/rules/drawing.md:139`).
- Prototip (yalnız çizim, çalışan oyunda yama): `headFit` havada da okunur, poz `TUCK`a doğru kıvrılır, gövde payın 0,72'si kadar iner,
  %10 kısalır. En derin giriş 17 → 2,4 px (`tavan-oneri.txt`); bugünkü ve önerilen kareler üst üste: `g/tavan-oneri.jpg`.

### his-4 (orta) Telefonda kenarda durup bakan oyuncu 7 karodan derin düşüşün dibini hiç göremiyor
- Yer: `game/camera.ts:320` (aşağı bakış ekranın %25'iyle sınırlı) ve `game/camera.ts:757` (üst bant; kısa ve geniş ekranda 0,44).
- 129 şehirde 606 kenar, kenarda 2 sn bekleyerek: 7 karodan derin 283 düşüşün hiçbirinin dibi görünmedi; 66'sı öldüren
  (`kenar-telefon-0.txt`, `kenar-telefon-1.txt`, `kenar-telefon-2.txt`; tarama süre sınırında durduğu için 166 şehrin tamamı değil).
  Masaüstünde 7-10 karo arasının çoğu görünüyor: öldüren 14/19, güvenli 21/28 (`kenar-bugun-masaustu-2.txt`).
- Örnek: Petra x 74, 12 karo, dibinde diken; diken çarpmadan 167 ms önce beliriyor (`g/kenar-petra.jpg`).
- Kök neden iki sınır: aşağı bakış payı 0,25 ekran; üstelik telefonda yolcu üst bant yüzünden ekranın %44'ünden yukarı çıkamıyor.
  Yalnız birinci sınırı açmak işe yaramadı (denendi), ikisi birlikte yaradı.
- Prototip `yama/kamera-kenar.patch`, aynı 48 şehir ve 210 kenar: öldüren düşüşte görünmeyen 30/55 → 10/55; 7-10 karo arası öldüren
  0/19 → 19/19, güvenli 0/28 → 22/28 (`kenar-prototip-telefon-2.txt`). Merdiven, çukur, tırmanış, baca sahneleri değişmedi
  (`kamera-sahne-prototip.txt`); kamera ve girdi testleri 83 geçti, çözücülü 4 test koşulmadı (`kamera-test-prototip.txt`).
- 10 karodan derini yine sığmaz (öldüren 1/9, güvenli 5/52). Bunun için araç hazır: `game/edgeHints.ts` kadraj dışındaki dikeni kırmızı
  diş, basılacak yeri açık çizgiyle gösteriyor ama yalnız ters yerçekiminde açık (`game/edgeHints.ts:25`). Kenarda durunca da açılsın.

### his-5 (orta) Sol ve sağ birlikte basılınca birbirini siliyor (klavye)
- Yer: `game/input.ts:261-270`, `game/sim.ts:3944` (`sağ − sol`).
- Parmak değiştirirken 30 / 60 / 100 ms üst üste binen tuşlarda yüz 33 / 67 / 100 ms geç dönüyor; havada dönüş taşması 5,4'ten
  7,1 / 8,7 / 10,1 px'e çıkıyor. Sağ basılıyken sola 150 ms dokunuş hızı yalnız 100'den 66'ya indiriyor (`basis3.txt`).
- O aralıkta atılan dash eski yöne gidiyor (yön 0 olunca yüzün baktığı yer kullanılır, `sim.ts:3988`).
- Prototip: son basılan kazanır (aynı yama). Her üst üste binmede yüz 0 ms, taşma 5,4 px; dokunuşta hız 9'a iniyor (`basis3-prototip.txt`).

### his-6 (orta) Yay, zıplama basılı tutulmadan yarım fırlatıyor ve bunu kimse söylemiyor
- Yer: `game/tips.ts:38`, `components/Bestiary.tsx:32`; davranış `game/sim.ts:5299-5317`.
- Tuş bırakılmış 4,1 karo, basılı 7,4, tam zamanında 10,8 (`basis2.txt`). 76 yayın 27'sinde (16 şehir) yalnız tutunca varılan bir durak var;
  15'inin yakınında tabela yok; tabelası olanların hiçbiri yayda tuşu tutmayı söylemiyor (`yay.txt`, `yay-ipucu.txt`).
- Bayburt 68 ve Hakkâri 141: yaya zıplayıp bırakan, sonradan basan ve değince dokunan oyuncu duvarın üstüne çıkamıyor (4,1 / 5,3 / 5,1 karo);
  Bayburt'ta baştan basılı tutan çıkıyor (`yay2.txt`). Yol tıkanmıyor: aynı duvar duvar sekmesiyle de çıkılıyor (`yay3.txt`, 2-9 sekme).
- Celeste'te yay tuştan bağımsız tam fırlatır (`Player.cs:1863`, `1898`: `AutoJump = true`). Bunu değiştirmek fiziktir; söz yeter.

### his-7 (orta, denenmedi) iPhone kabuğu alt kenar hareketini ertelemiyor
- Yer: `ios/App/App/SceneDelegate.swift:11` (düz `CAPBridgeViewController()`), `components/TouchControls.module.css:47-49`.
- Çubuk yatay iPhone'da alt kenara 4 px uzakta duruyor (844×390: y 286-386) ve dokunma alanı kenara dek iniyor. Kenardan yukarı itiş (halat,
  yukarı dash) sistemin "ana ekrana dön" hareketiyle çakışabilir. Oyunlarda bunun için `preferredScreenEdgesDeferringSystemGestures`
  verilir; depoda yok. Yalnız kod okundu, gerçek cihazda denenmedi.

### his-8 (düşük) ↑ ya da W ile zıplayan oyuncunun ileri dash'i çapraz yukarı çıkıyor (klavye)
- Yer: `game/input.ts:8-14` ve `268` (↑ ve W hem zıplama hem yukarı). Oyunun kendi ipucu zıplama için ↑ gösteriyor (`components/HudBits.tsx:212`).
- Aynı niyet (zıpla, sağa dash): Z ile yön [1, 0], tepe 2,1 karo; ↑ basılıyken [0,71, −0,71], tepe 4,0 karo. 5 karo yukarıda diken varsa
  Z ile zıplayan geçiyor, ↑ ile zıplayan ölüyor (`ok-dash.txt`). Haritalarda böyle 33 yer var, 15 şehir (`tavan-dikeni.txt`).
- Açık havada çapraz dash daha uzağa götürdüğü için davranış kaldırılmamalı; oyuncuya söylenmeli.

### his-9 (iyileştirme) Telefonda yön değiştirmek için başparmak 48 px geri gitmeli
- Yer: `components/TouchControls.tsx:26-41`. Tam itişten sonra yürüyüş 31, ters dönüş 48 css px sonra (`dokun.txt`, gerçek dokunma).
- Merkez parmağın 36 px arkasından geliyor. Yalnız yatayda 22 px'ten gelirse durma 16, ters dönüş 33 px (`cubuk.txt`; benzetim
  bugünkü tarayıcı ölçümünü ±1 px veriyor). Uçtaki yön eşikleri değişmez, yürüme hızı zaten iki durumlu.
- Dikkat: "aşağı" kuralı (`|x| < y × 0,7`) ham açıyla hesaplanmalı, yoksa çapraz itişte ince platformdan düşülür.

### his-10 (iyileştirme) Sert iniş, duvar sekmesi ve yay parmakta hissedilmiyor; iniş sesi her yükseklikte aynı
- Yer: `components/Game.tsx:739-924` (`land`, `walljump`, `spring` için `haptic` yok), `game/audio.ts:624`.
- Toz ve sarsıntı düşüş hızıyla büyüyor (`game/render.ts:922-938`), ses ve titreşim büyümüyor. Yalnız kod okundu; his iPhone'da denenir.

### his-11 (düşük, fizik) Çapraz ya da yukarı dash sürerken basılan duvar sekmesi 67-133 ms bekliyor
- Yer: `game/sim.ts:3731` (`dashDir[1] !== 0` ise kesilmez). Yatay dash'te sekme aynı adımda (`basis2.txt`, 5 ve 5b).
- Basış kaybolmuyor, gecikiyor. Celeste her yönde hemen sektirir (`Player.cs:3511-3542`).
- Çözücü yolları da bu hamleyi kullanabildiği için bütün şehirler yeniden doğrulanır: tek başına değmez, ilk sürümden sonra başka bir
  fizik değişikliğiyle birlikte.

## Ölçüldü, kusur sayılmadı

- **Çarpışma kutuları** (İstanbul, Tiflis; ilk öldüren konumda çizimlerin örtüşmesi): yedi düşman türü, ok, tavan dikeni ve yürüyerek girilen
  yer dikeni ancak çizimler iç içeyken öldürüyor; baş hizasındaki ok öldürmüyor (`kutu-istanbul.txt`, `kutu-tiflis.txt`, `g/kutu-*.jpg`).
  Dikine düşüşte yer dikeni ayak çizimine 1,8-2,6 px kala öldürüyor; sınır dikenin çizilen ucuyla aynı satırda (`terrainDraw.ts:5065`),
  pay ayakların iki uç arasına denk gelmesinden. 60 Hz'de bir karelik düşüşün yarısı.
- **Vuruş anı**: ezmede 60, boss'ta 90-140 ms kısa donma var (`Game.tsx:692`, `763`, `871`, `879`); basış bu sırada mandalda bekliyor.
- **İnişin görünmesi**: 5 şehrin gerçek yolunda 481 iniş; telefonda 443'ü kalkıştan beri kadrajda, çarpmadan ortanca 600 ms önce
  (`yol-dusus.txt`). 250 ms'den geç görünen 4; biri ışınlanma kapısı.
- **Koşarak inilen kenarlar**: 677 düşüşte 172 öldürenin yalnız 3'ü 250 ms'den geç görünüyor (Hakkâri 60, Siirt 64, Erzurum 251), hepsi az önce
  tırmanılan bacaya geri düşüş (`dusus-*.txt`).

## Denendi, tutmadı

- Kırklareli x 126'da (tahta çarpmadan 75 ms önce görünüyor) kök neden "yukarı bakışın yavaş sönmesi" sanıldı; çabuk söndüren prototip
  sonucu değiştirmedi (`yol-dusus-prototip.txt`). 481 inişte tek yer; bulgu yazılmadı.
- Aşağı bakış sınırını tek başına açmak (his-4) işe yaramadı.

## Fizikte farklı ama şimdi dokunulmasın

Kısa zıplamanın yüksekliği (1,72 karo; Celeste 0,88), havada yönü bırakınca 1 karo kayma, ekranı 4,7 sn'de geçme. Üçü de Celeste'ten farklı ama
176 şehrin haritası, altın süreleri ve hayaletleri bu sayılarla kuruldu. Ters yöne basınca havada 150 ms'de duruluyor; kazanç, bütün şehirleri
yeniden doğrulamayı karşılamaz.

## Yalnız gerçek iPhone'da anlaşılacaklar

1. 120 Hz iPhone'da oyunun kare hızı: `Info.plist`'te `CADisableMinimumFrameDurationOnPhone` yok; 60'ta mı kalıyor.
2. Parmaktan görüntüye toplam gecikme (yavaş çekim videoyla) ve zıplama sesinin gecikmesi, hoparlörde ve Bluetooth kulaklıkta.
3. Alt kenardan yukarı itişte ana ekrana dönme (his-7), köşelerde Denetim Merkezi.
4. Yön değiştirme mesafesi: bugünkü 48 px ile önerilen 33 px yan yana; başparmak yorgunluğu, 10 dakikalık oyun.
5. Yön ve DASH'e birlikte basış: önerilen 50 ms'lik düzeltme istenmeyen dönüş yapıyor mu.
6. Titreşimin gücü ve zamanı: ezme, ölüm, bayrak; eklenirse sert iniş, duvar sekmesi, yay.
7. Bluetooth oyun kolunda gecikme ve ölü bölge (çubukta 0,4).
8. Düşük güç modunda (30 ya da 60 Hz) his.

## Denenmeyenler

Boss teması ve zehirli su sınırı (yalnız kod okundu), 120 Hz'de dokunma, ses ve titreşimin kendisi, prototiplerin tip denetimi, prototiplerle çözücü ve
boss botları, 166 şehrin tamamında kenar taraması (129 şehir).

## Betikler

| Betik | Ne ölçer |
|---|---|
| `b/egri.ts`, `b/celeste.mjs` | hareket ve zıplama eğrisi, iki oyun |
| `b/basis.ts`, `b/basis2.ts`, `b/basis3.ts`, `b/basis3k.ts` | geç, erken, ters sıralı, üst üste binen basışlar; k = prototip |
| `b/gecikme.cjs`, `b/dokun.cjs`, `b/dokun-dash.cjs`, `b/dokun-dash-k.ts`, `b/cubuk.mjs` | basıştan kareye, dokunma, çubuk |
| `b/dashgec.ts`, `b/esit.mts` | dash yönü prototipi, motorun aynı kalması |
| `b/olum.cjs`, `b/inis.ts`, `b/yay.ts`, `b/yay2.ts`, `b/yay3.ts`, `b/ok-dash.ts` | ölüm, iniş, yay, ↑ ile dash |
| `b/kutu.cjs`, `b/tavan.ts`, `b/tavan-hepsi.ts`, `b/tavan-oneri.cjs`, `b/tavan-dikeni.ts` | çarpışma ve çizim |
| `b/dusus.ts`, `b/yol-dusus.ts`, `b/kenar.ts`, `b/kenar-k.ts`, `b/kenar-foto.cjs` | kamera ve düşüş |
