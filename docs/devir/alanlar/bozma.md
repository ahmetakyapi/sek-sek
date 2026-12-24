# Bilerek bozma denemesi (24 Aralık 2026, d520d68, http://localhost:3200)

Puan: 8/10. Kilitlenen ekran, sayfa hatası, iki kez yazılan ödül/skor ya da silinen rekor çıkmadı. Bir orta önemde koşu kaybı (çift dokunuş),
bir orta "geri" kaybı, beş düşük bulgu var.

## Bulgular
1. ORTA · Mola'da "Şehirler"e çift dokunuş çıkış onayını atlar. components/Game.tsx:4388-4406 (leaveRun 3445). Onay kartı düğmelerin yerine çizilir,
   "Evet, Şehirler" tam "Şehirler"in altına düşer. 1280x720, 844x390, 390x844'te aynı (t5.cjs, g/onay-844.png). Günlük tek hakta 250 ms arayla
   iki dokunuş: harita ekranı, dailyTry dolu, "gunluk-y" (yarıda bıraktı) gönderildi (t14.cjs). "Ana Menü" ve "Mağaza"da olmuyor.
   Düzeltme: Vazgeç solda / Evet sağda yetmez (Mağaza sağda); onay açıldıktan sonra ilk ~400 ms "Evet"i kapalı tut. Fizik: hayır.
2. ORTA · Tarayıcı geri düğmesi koşuyu sorusuz siler. Game.tsx'te popstate/beforeunload/pushState yok. Geri: sayfadan çıkılır; ileri: ana menü,
   koşu yok (t3.cjs). Rekor ve kayıt durur, yalnız süren koşu gider. Düzeltme: oyuna girerken bir geçmiş kaydı ekle, geri gelince Mola aç. Fizik: hayır.
3. DÜŞÜK · Co-op'ta oyun kolu hazır diyemez, molayı kapatamaz. Coop.tsx:645 (sample yalnız `run` evresinde), 498-499'daki `ready` dalı ölü kod.
   İki kolda A: "Hazır mısınız" kalır; Start molayı açar, kapatmaz (t4, t14). Fare/dokunma/klavye ile geçiliyor. Race.tsx:203,245 aynı yapıda (yalnız okundu).
4. DÜŞÜK · Co-op geri sayımında odak kaybı ve Esc yok sayılır, koşu odaksız başlar (Coop.tsx:422-430, 457-461; t14). Sekme gerçekten gizlenirse rAF durduğu için etkisi olmaz.
5. DÜŞÜK · Co-op molasında müzik kısılmaz (sound.duck yalnız Game.tsx:2456'da 'pause'/'photo'); t4/t14 kısık:false. Ses menüye çıkınca doğru değişiyor.
6. DÜŞÜK · Shift basılıyken R sormadan şehrin başına döner (input.ts down(): KeyR; Game.tsx onRestart). 90 sn'lik koşu sıfırlandı (t9). Shift'i dash sananlar için tuzak
   (oyun kendisi "Shift dash atmaz" uyarısı veriyor). Kısayol bilerek konmuş; düzeltme kararı kullanıcının.
7. DÜŞÜK · Çevrimdışı biten şehir skoru: ekrandan çıkılıp bağlantı dönünce o oturumda gönderilmez, uygulama yeniden açılınca gider (t15: 0 sonra 1).
   LevelComplete.tsx:115-133 cihaz kuyruğunu (lib/skorGonder.ts) kullanmıyor; syncBests yalnız ilk okumada (Game.tsx:1391-1401).

Bulgu sayılmayan davranış: R'ye art arda basmak her basışta 1 düşüş yazar (sim.ts:5758, 6 basışta 5 düşüş). "Sıradaki" düğmesine çift tık
şehir kartını atlayıp oyunu başlatır (t1). Bitiş ekranlarının çoğunda Esc bir şey yapmaz (kumEnd'de denendi).

## Fizik (8 şehir, maymun.ts)
276 koşu, 1,24 milyon adım (her bayraktan 2 tohum x 25 sn). NaN yok, dışarı çıkma yok, takılma yok, aynı tohum aynı sonuç (bayrak başına 1 koşu iki kez).
Tek işaret: tiflis bayrak 11, tohum 13000, adım 1008: ters yerçekiminde göğe düşen gövde haritanın üstünde duvara 8 adım girip ölüyor. Ölümün kendisi
tasarım (tavandan göğe düşüş), oyuncu etkilenmiyor: bulgu değil, bu yüzden tuş dizisi kısaltılmadı.

## Denenen, sorun çıkmayan
Ölürken mola; ölürken 6 kez R; 25 kez Esc; boss düşerken mola (boss kaydı yazılı, müzik katmanı söndü); bitiş anında Esc; bitişten menüye ve yeniden giriş;
bitişte 4 kez odak kaybı/dönüş (1 skor, koşu 40->41, görev bir kez); molada gizle/göster x5 ve oyunda odak kaybı; molada grafik; molada yolcu (çift tıkla);
dil (başka sekmeden, molada); ekran döndürme (oyunda, molada, fotoğrafta); bütün tuşlar x2 (tek kişilik ve co-op); çevrimdışı bitiş ve sıradaki şehir;
günlük başlatmaya çift tık; Parkur Zinciri son can + R; Kum Saati'nde kesit biterken Esc, sonra düz şehir; Günün Parkuru sıradakine çift tık;
Boss Rush'ta iki arena + odak kaybı; Hikâye'de konuşurken odak kaybı; Düello yarıda bırakıp düz şehir; co-op eş ölümü, ikisi birden ölüm, bırakma.

## Denenmeyen / sınırlar
Diğer 158 şehir; gerçek sunucu, giriş ve bulut (API sahteydi); service worker ile çevrimdışı açılış; gerçek sekme gizleme (olay elle gönderildi;
oyun akarken `hidden` denemesi molaya denk geldi, oyunda yalnız `blur` denendi); molada ekrandan dil düğmesi; Yan Yana Yarış, Kule, Kupa, Ayna, Turnuva,
Çarkıfelek, düzenleyici; dolu depo (yalnız karakter ekranına dek). Makine doluydu, oyun saniyede birkaç kare aktı: kare hassasiyetindeki yarışlar kaçmış olabilir.
Modlar ekranında bir sekme çöktü; çekirdek kaydı bellek yetmezliği (OOM) gösteriyor, ikinci koşuda olmadı.
