# İlerleme ve kayıt: denetim notları

Sürüm: d520d68 (canlının aynısı), `/home/user/sek-sek-tur`, yalnız okundu. Kanıt dizini: `/tmp/claude-0/s/033278021990/scratchpad/tur/kayit/` (aşağıda `K/`).
Makine yük altındaydı (yük 30-40, dört çekirdek); süre yerine sayı, bayt ve oran verildi.

## Puan: 6,5 / 10

Kaydın temeli türünün iyilerinden sağlam: dokuz eski sürümün kaydı kayıpsız açılıyor, iki cihaz ve iki sekme birbirini ezmiyor, bitiş ekranında kapatmak rekoru kaybettirmiyor.
Puanı düşüren dört şey var:

1. Şehrin ortasında uygulama kapanırsa bütün koşu gidiyor (Celeste "Kaydet ve Çık" ile aynı odadan, çilekleriyle sürer).
2. Şifresini unutan oyuncunun hesabı ve ilerlemesi kalıcı olarak gidiyor.
3. iPhone'da (uygulama yalnız yatay) oyuncu bir şehirde neyi kaçırdığını kartta ve listede göremiyor; aynı bilgi masaüstünde ve iPad'de var.
4. 166 şehrin 85'inde bulunan hatıra, pul, nazar ve boss hiçbir sayaca, cüzdana, atkıya yazılmıyor.

## Sağlam çıkanlar (denendi)

| Deneme | Sonuç | Kanıt |
|---|---|---|
| 9 eski sürümün (12-24 Aralık) kendi koduyla üretilmiş kayıt bugünkü kodla açılır | 9/9 kayıpsız (örnek 89 şehir, 164 hatıra, 44 pul, 59 nazar, 89 boss, 23 mühür); bulut gidiş dönüşü aynı; yeniden yükleme sabit | `K/01.log` |
| Yeni alanı tanımayan eski sayfa buluta yazar | hiçbir ilerleme alanı düşmüyor, bilinmeyen şehir korunuyor | `K/08.log` |
| Birleşmenin sırası | A+B ile B+A aynı ilerleme, ikinci birleşme değiştirmiyor | `K/08.log` |
| İki cihaz çevrimdışı, sonra eşitleme | şehir, hatıra, pul, nazar, dolap birleşiyor; yalnız sayaçlar eksik (zıplama 700, gerçek 1200) | `K/03.log` E |
| İki sekme aynı anda | ikisinin şehri de duruyor, boşta 3 sn'de 0 yazım | `K/t3.log` |
| Bitiş ekranında kapatma | rekor duruyor | `K/t5.log` |
| Depo dolu, hayalet var | en büyük hayalet silinip kayıt yazılıyor; hayalet yoksa eski kayıt bozulmuyor | `K/02.log` |
| iOS: localStorage silinmiş (sahte eklentiyle) | 89 şehir yedekten dönüyor | `K/native.log` |
| iOS: yedekten önce depoya yazan var mı | yok, ilk 4 sn'de 0 yazım | `K/t10.log`, `components/NativeShell.tsx` |
| Güncelleme sonrası inmeyen parça | "Bu ekran yüklenemedi", Sayfayı Yenile, Geri (kod okundu, denenmedi) | `components/lazyScreens.tsx:60-97` |
| Var olan testler (cloud, scores, kayitSifirlama, gorevler, cityFilter) | 120/120 geçti | `K/depo-test.log` |

Oyuncu tarafında güçlü olanlar: mola paneli ("Bu Şehirde") ve bitiş ekranı neyin kaldığını tek tek söylüyor (`K/t2-1-mola.png`, `K/t9-atina-bitis.png`);
ilk 22 şehirde 11 ayrı anda yeni bir şey açılıyor; dünya defterleri yeni yolcu açıyor; ortalama oyuncu şehir başına 5,5 parça kazanıyor, bir bere 4-6 parça.

## Bulgular

### kayit-1 · kritik · Şehrin ortasında uygulama kapanırsa koşu ve hatıralar gidiyor
Edirne'de 2 hatıra, gizli pul ve 3. bayrak alındı, sayfa kapatılıp açıldı: hatıra `[false,false,false]`, bayrak -1, süre 0; yalnız pul kaldı (`K/t2.log`).
Yalnız bitişte yazılıyor (`components/Game.tsx:2959` ve sonrası). Çok Zor şehirde bronz süresi ortalama 307 sn, ilk geçiş daha uzun (`K/10.log`).
Çözümün zemini hazır: `snapshot`/`restore` (`game/sim.ts:5855`, `:5914`) JSON'dan geçip bayrağa dönünce 166/166 şehirde aynı oynuyor, ortalama 3,1 KB (`K/09.log`). Fizik değişmez.

### kayit-2 · kritik · Şifresini unutan oyuncu bütün ilerlemesini kaybediyor
Taklit sunucuyla denendi: 54 şehirli hesaptan çıkınca cihazda 0 şehir kalıyor; giriş ekranında kurtarma yolu yok (`K/t12.log`, `K/t12-giris.png`).
API'de şifre değiştirme ya da kurtarma ucu yok (`app/api/players`: üyelik, giriş, me, save, profile). Üyelik ve çıkış metni uyarmıyor (`components/AuthForm.tsx:45-124`, `components/Game.tsx:3930-3950`).

### kayit-3 · orta · iPhone'da neyin eksik olduğu görünmüyor, eksiğe gidilemiyor
`Info.plist` iPhone için yalnız yatay. Üç iPhone boyunda listede süzgeç, arama, özet ve kartta Hatıra/Pul/Nazar/Boss: YOK; iPad ve masaüstünde hepsi var (`K/t8.log`, `K/t8-874-kart.png`, `K/t8-1440-kart.png`).
Defter > Şehirler satırına dokununca hiçbir şey olmuyor; Defter > Profil > Eksik satırında Oyna yok; Türkiye listesi 81 satır, 32,6 ekran kaydırma (`K/t11.log`).
Kök: `components/Game.tsx:4094` (`short:hidden`), `:4217-4227` ve usta görevi (`[@media(max-height:500px)]:hidden`), `components/CityList.tsx:52`, `components/Notebook.tsx:242`.

### kayit-4 · orta · Dünya defterlerinde toplananlar sayılmıyor (85/166 şehir)
Atina ve İstanbul aynı biçimde %100 bitirildi: mağazada 6'ya karşı 13 parça; Atina'dan sonra Defter "Şehir 0/81, Hatıra 0/243, Pul 0/81, Nazar 0/81, Boss 0/81", unvan "Yeni Yolcu" (`K/t9.log`).
Kök: sayımlar `LEVELS` ile (`components/Game.tsx:449-468`, `lib/achievements.ts:29-33`, `components/Notebook.tsx:34-61`, `components/Album.tsx:89`); `components/BookMap.tsx` pul, nazar ve boss göstermiyor. Usta mührü ise bütün defterlerden sayılıyor (tutarsız).

### kayit-5 · orta · Rahat Mod koşusu normal rekorun üstüne yazıyor
%60 hızda 62 sn, normal 70 sn'nin yerine geçti, ekranda "Yeni Rekor" ve altın madalya (`K/t5.log`); bulut birleşmesi de rahat olanı seçiyor; yalnız Rahat Mod altınıyla "Altın Adım" 5/5 (`K/07.log`).
Kök: `components/Game.tsx:2959` öteki bütün modların tersine `relaxed`e bakmıyor; `lib/storage.ts:471`; `lib/achievements.ts` `golds`. Önerilen kural beş durumda doğru (`K/15.log`).

### kayit-6 · orta · Kayıt okunamazsa oyun sessizce sıfırdan başlıyor ya da hiç açılmıyor
Yarım JSON: "Yolculuğa Başla", ilk yazımda eski metin gidiyor. Tek şehirde `items` yok ya da `charms: null`: her açılışta İngilizce "This page couldn't load" (`K/t1.log`, `K/t1-charms_null.png`, `K/02.log`, `K/14.log`).
Bugün bilinen doğal bir tetikleyici bulunamadı; bu bir emniyet eksiği. `app/error.tsx` ve `app/global-error.tsx` yok.

### kayit-7 · orta · Kayıt tutulamıyorsa oyuncuya söylenmiyor
Depo kapalıyken oyun normal açılıyor, uyarı yok (`K/t1.log`, `K/t1-depo_kapal_.png`); `writeSave` başarısızlığı 39 çağrının hiçbirinde kullanılmıyor.

### kayit-8 · orta · Geri dönen bayat sayfa yeni ilerlemeyi silebiliyor (benzetim)
Depolama olayını kaçırmış sayfada "Müzik"e basınca depo `['istanbul']` iken `[]` oldu (`K/t4b.log`). Öbür sekme açıksa düzeliyor (`K/t4.log`).
Safari'nin geri kaydırma önbelleği benzetildi; gerçek Safari'de denenmedi, Chromium sayfayı önbelleğe almadı (`K/t3.log`).

### kayit-9 · düzeldi (30 Aralık 2026, `lib/achievements.ts`) · Uzun yolda ara hedef tükeniyor
Ortalama oyuncuda 47. ile 81. şehir arasında 34 şehir boyunca yeni bir şey açılmıyor; dünya defterlerinde 3. şehirden defter sonuna kadar yok (`K/13.log`). Sayılı başarımlar 10'dan 81'e atlıyor.
Yedi bölge ve illeri `lib/regionCup.ts` `REGIONS` içinde hazır.

### kayit-10 · orta · Yeni oyuncu bazı günlerin bonusunu ve haftanın sandığını alamıyor
Beş şehir açmış oyuncu 90 günün 15'inde günün bonusunu, 13 haftanın 3'ünde sandığı alamıyor; görev 31. şehirde başlayan ikinci defteri ya da kilitli Haftanın Şehri'ni istiyor (`K/05.log`).

### kayit-11 · orta · iOS yedeği hayaletleri de taşıyor ve kendini koruyamıyor
Kayıt 13 KB iken yedek 81 şehirde 2,4 MB, 166 şehirde 4,9 MB (varsayım: 3 dakikalık hayaletler) ve her kayıt değişikliğinde yeniden yazılıyor. Yedek okunamazsa ya da kayıt bozuksa sağlam yedek 89 şehirden 0'a eziliyor (`K/native.log`).

### kayit-12 · düzeldi (30 Aralık 2026) · Günün Şehri, yeni şehir açınca değişiyor
Durumların %92'sinde günün, %90'ında haftanın hedefi değişiyor (`K/12.log`). En küçük karma ile %8,7'ye iniyor (`K/15.log`). iPhone'da bu iki hedef hiç görünmüyor.

### kayit-13 · düşük · Vitrin indirimi beş yolcuda öbür cihazda geri alınıyor
Lina 35'ten 32'ye, Teo 33'ten 29'a, Defne 36'dan 34'e; Uktun ve Memo doğru (`K/03.log` D). Kök: `lib/quests.ts:192` yalnız `uktun|memo`.

### kayit-14 · düzeldi (30 Aralık 2026) · Saati ileri alıp geri getirenin görevleri o güne dek sıfırlanıyor
Gelecek tarihli kayıt her birleşmede kazanıyor (`K/03.log` C).

### kayit-15 · düşük · Hesabım ile Defter farklı sayı söylüyor
Aynı kayıtta Hesabım "27 Gizli Pul, 18 Nazar", Defter "20/81, 13/81" (`K/t12.log`, `K/t6-orta.log`); hatıra ise ikisinde de 86.

### kayit-16 · düzeldi (30 Aralık 2026) · Chicago ve Hong Kong'da ilk oturumda alınanlar siliniyor
Yeni oyuncu tek oturumda bu iki şehirden (defterlerinin 8.'si) pul, nazar ya da boss alıp şehri bitirmeden kapatırsa yenilemede siliniyor (`K/03.log` A). Kök: `defaultSave` `wiped` yazmıyor (`lib/storage.ts:314`, `:405`).

### kayit-17 · sınır 640 bin karaktere çıktı (30 Aralık 2026) · Çok dolu kayıt bulut sınırına yaklaşıyor
81 şehirde bütün kurallar sınırın %65'i; 166 şehirde bütün kurallar ve iki yıl %104 (413, sessiz). 60 KB üstünde kapanırken gönderim `keepalive` almıyor (`K/06.log`, `lib/cloud.ts` `pushSave`).

## Yalnız gerçek iPhone'da anlaşılacaklar

- Koşu ortasında başka uygulamaya geçip 10-15 dakika sonra dönünce oyun baştan mı açılıyor (kayit-1'in sıklığı).
- 40, 81 ve 166 şehir bittikten sonra yedek (2,4-4,9 MB) UserDefaults'a yazılabiliyor mu, yazılırken kare atlıyor mu.
- Ayarlar'dan site verisi silinince ya da depo daralınca açılışta yedekten dönüş.
- Arka plana geçişte yedeğin gerçekten tamamlanması.
- Safari'de başka sayfaya gidip geri kaydırınca eski sayfanın yeni ilerlemeyi ezmesi (kayit-8).
- Ana ekrana eklenmemiş Safari'de bir hafta girmeyen misafirin kaydı.
- Üyelikte iPhone'un şifreyi anahtar zincirine kaydetmeyi önerip önermediği (uygulama ve Safari ayrı ayrı).
- Uçak kipinde oynayıp bağlantı gelince eşitleme; saat dilimi değişince günün görevleri.

## Denenmeyenler

- Gerçek sunucu ve veritabanı (yerel sunucuda veritabanı yok): eşzamanlı yazma kilidi, 413 ve 429 yalnız kodda okundu.
- 12 Aralık'tan eski sürümlerin kendi kodu (klon sığ); o biçimleri `tests/cloud.test.ts` kapsıyor.
- `tests/antiCheat.test.ts` koşulmadı (çözücü ağır olabilir, makine dolu).
- WebKit kurulu değil: Safari'ye özgü davranışların hiçbiri denenmedi.
