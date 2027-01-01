---
paths:
  - "game/boss.ts"
  - "game/bossDraw.ts"
  - "game/bossFx.ts"
  - "scripts/bossbot.ts"
  - "tests/boss.test.ts"
  - "tests/bossMemory.test.ts"
  - "public/images/boss/*.webp"
  - "components/Figures.tsx"
---

# Boss’lar

Kural her şehirde aynıdır ve değişmez: **işaret → saldırı → yorgunluk → üstüne bas**. Saldırırken dokunmak yakar,
yorgunken yandan dokunmak zararsızdır; basış ya da dash can götürür. Hareketler saate ve oyuncunun durumuna (yeri, hızı)
bağlıdır, rastgelelik yoktur: aynı girdi aynı dövüşü verir.

- **Yorgunluk bitince gövde hemen yakar (24 Aralık 2026, ölçüldü).** Hamle başına 0,25 sn zararsız gövde denendi ve kaldırıldı: geç basan oyuncu
  sekmeyip boss'un içinde kalıyor, Amasya'da 40 dövüşte düşüş 11'den 25'e çıkıyordu (geç basışı sektirince de 23). Yanaşma payı `BOSS.tired` süresinden verilir.
- **Kenardan basış sayılır (26 Aralık 2026, elle oynanan Oslo).** Yorgun boss'un tepesini aşıp omzuna inen yolcu kutuya yandan giriyor, basış yutuluyordu (taranan inişlerin
  %3-6'sı). Düşüş hızı zıplayışın tepesini söyler (`BOSS.stompG`): tepe boss'u aşmışsa isabettir. İnişin dalgası yoldayken etiket "Dalgayı Atla!", havada top varken "Topa Dikkat!" der, sonra "Şimdi Bas!".
- **Co-op'ta iki hedef.** `BossHost.partner` eştir: 1. oyuncu düşmüşken (kurtarma balonu) boss ayaktaki eşi hedefleyip hamlesini sürdürür, kalkanın plakasına
  ikisinden biri basar. Boss koduna oyuncuya bağlı yeni kural yazarken eşi de say (`tests/twoBodies.test.ts`).

- **Kilit görünür, uyanma haber verir (27 Aralık 2026, elle oynanan Guanajuato).** Oyuncuyu izleyen iniş halkası kesik çizgili ve boştur; kilitlenince dolar ve oku çıkar (`target` `chasing`: `lunge`, `snare`).
  Atıştan uzağa kaçana yorgunluk yetişecek kadar uzar (`reachPad`, en çok `chargeWait`). Ayılırken "Uyandı, Çekil!" yazar, gövde `wakeSoft` sn yakmaz; hamlenin kendisi yakar. Dalıştan kalkarken de yakmaz (dalgayı atlayan yolcu gövdeye çarpıyordu).
- Orta kademede `throw` son `BOSS.aimLock` süresinde hedefi kilitler. Zor kademede son ana kadar izler.
  `planColumns` yağmur ve üçlü atışta o salvanın gerçek uyarı süresini kullanır. Üçüncü kademe yalnız son kaçışın yönünü
  hesaba katar. Kayma bir sütun aralığının en çok onda biridir. İşaretlenen sütunlar sonradan oynamaz.
  `readX` ve `lockedAim` dövüş, hareket ve kayıt geri yükleme sınırlarında eski hedeften arındırılmalıdır.
- **Ad ve portre.** Türkiye ve yurt dışında şehrin doğasından, yapısından veya çizimdeki nesneden kısa bir unvan ya da metafor seç.
  Kışın Kralı, Fenerli Fıçı ve Ova Kartalı bu yaklaşımı gösterir. Kişi adı, ad soyad veya bir kişiye ait eşya kalıbı kullanma.
  `game/boss.ts` içindeki `name` ve `nameEn` aynı fikri taşımalı. Hikâye ve konuşmaları da denetle.
  `tests/bossMemory.test.ts` her dilde adların benzersizliğini ve yeniden karşılaşma sözlerinin 40 karaktere sığmasını sınar.
- `ALL_LEVELS`'taki her şehrin portresi `public/images/boss/<city>.webp` altında. `game/paintings.ts` içindeki `bossArt` yolunu kullan.
  `components/Figures.tsx` kilitli kartta resmi indirmeden silüet gösterir. Görsel yüklenemezse aynı şehrin yerel çizimine döner.
  Portredeki ayırt edici öğeler, `game/bossDraw.ts` içindeki hareketli çizim ve şehir adı eşleşmeli.
- Yeni boss: `BOSSES` (ad TR/EN, can ≥ 3, `moves` sırası, hız, `tier`, kutu, nasıl yenileceğini söyleyen `taunt` TR/EN) +
  `bossDraw.ts` içinde `PAINT[şehir]`. Şehrin bir ayrıntısından doğar; şehrin dost hayvanıyla aynı tür olmaz.
- Hareketler: `charge` (toslar, duvarda sersemler) · `dive` (gölgesi düşer, dalar) · `hop` (üç sıçrar, yorulur) ·
  `burrow` (toprak kabarır, çıkar, savurur) · `throw` (üç kavisli atış, soluklanır) · `sweep` (yere vurur, yerden dalga) ·
  `rain` (işaretli sütunlara gökten yağar) · `volley` (yay çizen üçlü atış). Yeni hareket eklemek kural
  değişikliğidir: işaret süresi en az 0,6 sn, yorgunluk en az 2 sn olsun (dört yeni hamle için aşağıdaki "Dört yeni hamle" maddesi).
- **Yeni hareketler (5 Aralık 2026, kullanıcı: boss'ların yetenekleri ve atışları çok daha iyi olsun).** Üçü de yerinde durur,
  oyuncuya bakar, açık işaretle başlar, her salvodan önce yeni işaret verir, sonunda yorulur (`BOSS.tired` 2,0 sn). Sabitler `BOSS`ta:

  | Hareket | İşaret | Saldırı | Kademe 1 / 2 / 3 | Güvenli cevap |
  |---|---|---|---|---|
  | `sweep` | ilk 0,75 sn (`sweepWarn`; basılınca uyandıysa +0,35 `sweepAfterHit`), zincirde 0,6 / 0,5 / 0,5; iki yana dışa kayan kırmızı oklar, yerde çatlak ışığı | iki yana yerden dalga (9 px boy, `kind: 'wave'`), 0,35 sn çöker | dalga 2 / 2 / 3, hız 110 / 140 / 155 px/sn | üstünden atla (dalgalar arası ≥ 0,85 sn, zıplama ~0,64 sn havada) |
  | `rain` | ilk 0,8 sn, zincirde 0,55; sütunlar yerde halka + tepeden inen ışık şeridi | nesne 130 px yukarıdan düşer (~0,67 sn), gölgesi büyür, `kind: 'rain'` | yağmur 1 / 2 / 3, sütun 3 / 3 / 4, aralık 64 / 56 / 56 px | sütunların arasına çekil (aralık ≥ 46 px, oyuncu 14 px) |
  | `volley` | ilk 0,7 sn, zincirde 0,5; üç düşüş yeri yerde halka | üç yüksek kavisli mermi aynı anda | salvo 1 / 2 / 3, aralık 64 / 56 / 56 px | halkaların arasında dur ya da uzaklaş |

  Tasarım kuralları: (1) yerler işaretin **başında** seçilir ve işaret boyunca değişmez (kademe 1 oyuncunun durduğu yere, 2-3 işaret
  + uçuş boyunca varacağı yere göre; `ahead`), ekranda görünen hedef düşülecek yerin ta kendisidir (`bossCues`, test bekler).
  (2) Bir salvo yere inmeden sonrakinin işareti başlamaz: aynı anda iki tehlike yok. (3) İkinci ve üçüncü salvo yarım aralık
  kayar (bir öncekinin boşluğuna düşer: yer değiştirmek gerekir, ezber değil). (4) Noktalar hep arenanın içinde ve aynı sayıda:
  duvarın dibindeki oyuncu için taşan nokta öbür yana geçer (`spread`). (5) Yer dalgası arena kadar yol alıp yere gömülür
  (sonsuza dek kaymaz). (6) Yükseklik karışmaz: dalga hep atlanır, yağmur ve üçlü atış hep yanlara kaçılır.
  İlk eklenenler: Edirne `sweep` (davul gümbürtüsü), Erzurum `sweep` (çığ), Ankara `rain` + `volley` (evrak, mühür), Nevşehir
  `rain` (kum torbası), Sivas `rain` (buz sarkıtı), Kayseri `volley` (mantı). `moves[0]` değişmedi (arenanın sahanlığı ona bağlı).
- **Dört yeni hamle ve öfke evresi (18 Aralık 2026, kullanıcı: yeni boss'lar değişik yetenek ve durumlar taşısın).** Kural aynı (işaret →
  saldırı → yorgunluk → üstüne bas); hamleler yalnız **kaydında yazan** boss'ta çalışır, eski sekiz hamlenin ve eski şehirlerin hiçbir süresi
  değişmedi. **Yeni boss'lar (bu tarihten sonra eklenenler) bu dördünden ve öfke evresinden (`fury`) en az birini taşır**; Kolay (kademe 1)
  şehirde kullanma (botlar ≤ 2 düşüş şartını tutturamıyor), Orta ve üstünde kullan. Sabitler `BOSS`ta, kanıt `tests/boss.test.ts` "yeni hamleler".

  | Hamle | İşaret | Kaçış / çözüm (tabelada söylenir) | Süre | Arena gereği |
  |---|---|---|---|---|
  | `shield` (mantık: mekanikle birlikte) | 0,9 sn: boss havalanır (72 px: plaka telefonda düğmelerin üstünde kalsın; asılıyken gövdesi yakmaz), kalkan baloncuğu belirir, oyuncuya **uzak uçta tek plaka** yanar | Kalkan açıkken basılamaz. **Plakaya bas** (ayakta durup merkezi `plateReach` içinde): kalkan kırılır, boss plakanın yanına düşer ve 2,6 sn yorulur. Boss havada plakanın hemen yanında (gövde kenarı plakadan `plateBeside` 26 px) asılı durur, kesik çizgili akan ışık bağıyla plakaya bağlıdır (`bossFx.ts`), oyuncuyu izlemez; bu sırada işaretli (0,7 sn) yağmur sütunları yollar, plakanın çevresi güvenli. **Tek plaka (21 Aralık 2026, kullanıcı: "boss yukarıdayken plaka basmaları çok kötü duruyor, yere inmesi için daha tutarlı olsun"):** eskiden iki uçta iki plaka, "1/2 · Şimdi Öbürü!" ve oyuncuyu havadan izleyen boss vardı; basınca nereye düşeceği belli değildi. Şimdi düşeceği yer baştan bellidir: plakaya basan oyuncunun yanı. Süre sınırı yok, kilitlenme yok (plaka hep yerde, yağmur ona düşmez). Plaka yalnız kalkan kurulduktan sonra sayılır. Kırılınca boss hızla düşer (`shieldFall`; düşüş süresi yorgunluğa eklenir), düşerken de basılır. Boss'un üstünde "Plakaya Bas!" yazar; kadraj oyuncu ile plakayı birlikte tutar (`camera.ts`, sığmazsa oyuncu). | ~5-8 + 2,6 | Yok (plaka arenanın uçlarından türer, karo gerekmez) |
  | `summon` | 0,8 sn: oyuncuya uzak uçta tek halka, kıvılcım ve yürüyüş yönünü gösteren oklar | **Yaratık cephanedir (30 Aralık 2026, kullanıcı: "çıkardığı yaratıklara ne yapılacağı anlamsız").** Yaratıklar aynı halkadan `summonGap` (1,15 sn) arayla tek tek çıkar (2/3/3), düz yürür (85/95/105 px/sn), başlarında altın "bas" oku taşır. Üstüne basılan ya da dash yiyen yaratık boss'a **fırlar** (`kickMinion`, `kind: 'thrown'`, yolcuyu yakmaz), değince öbürleri kaçar, boss `summonDazed` (2,8 sn) yorulur: tek basış yeter. Üstlerinden atlayan da geçer: sıra gömülünce boss kısa yorulur. | ~4-6 + 2 (basılırsa daha kısa) | Yok |
  | `quake` | 0,95 sn (zincirde 0,7): işaretli 56 px'lik zemin parçalarında çatlaklar, yerde halka | Parçalar 0,9 sn dikenlenir; **aradaki boşlukta dur ya da sahanlığa çık**. Parçalar arası ≥ 1,2 parça boşluk. Kademe 1-2: 2 dalga × ≤2 parça, 3: 3 dalga × ≤3 parça | 3,5-5,5 + 2 | **Sahanlık** (`finales/index.ts`: ilk hamle `charge` ya da kayıtta `quake`/`fury: 'quake'` varsa otomatik) |
  | `teleport` | 0,8 sn: gövde parıldar, iniş yeri yerde halka | Boss kaybolur (0,45 sn, dokunulmaz), işaretli yere çıkar ve iner; iki yana şok dalgası: **halkadan çekil, dalgayı atla**. Kademe 3 bir kez daha ışınlanır (0,8 sn işaret) | 2,5-4 + 2 | Yok |

  **Öfke evresi (`BossDef.fury`, durum):** can asıl canın yarısına inince (vuruş anında `bossFx fury`: "Öfke Evresi!", kızıl ışık, uğultu)
  boss %12 hızlanır, hamleler arası %15 kısalır ve hamle listesine `fury` hamlesi eklenir. İşaret ve yorgunluk kısalmaz. Yalnız `fury` yazılı
  boss'ta.

  Tasarım kuralları: (1) her hamle kendi işaretiyle başlar, işaret ≥ 0,6 sn; (2) çözüm tabelada tek cümleyle söylenir; (3) mantık hamlesi
  (`shield`) bir arena mekaniğiyle (plaka) birlikte çalışır ve kilitlenmez; (4) tehlike yerleri işaret başında seçilir, işaret boyunca
  değişmez (`bossCues`); (5) zayıf oyuncu botu geçer, boss süresi `BOSS_TIME` ≤ 45 sn (aşarsa hamle sayısını ya da canı azalt; ölçü: kalkan ~8 sn,
  diğerleri ~4-6 sn / can); (6) rastgelelik yok.
  **Tabela kalıbı (TR + EN, `taunt`):** "Kalkanını açınca uzak uçta yanan plakaya bas; kırılınca yanına düşer, üstüne bas!" / "When its shield rises, step on the plate that lights at the far end; stomp it when it drops beside it!" ·
  "Yardımcıları uzak uçtan sıra hâlinde yürür: üstlerinden atla. Yorulunca üstüne bas!" / "Its minions march across from the far end in a line: jump over them. Stomp it once it tires!" ·
  "Yer çatlayınca sahanlığa çık ya da boşlukta dur!" / "When the ground cracks, climb the ledge or stand in the gaps!" ·
  "Işınlanacağı halkadan çekil, dalgayı atla!" / "Leave the ring it will land on, then hop the wave!" · öfke: "Yarı canda öfkelenir: …"/"At half health it rages: …".
  **Hangi şehir fikrine hangisi:** kalkan, zırh, kapı, cam, kubbe → `shield`; kalabalık, sürü, çırak, yavru, arı → `summon`; deprem, çökme, buz, zemin → `quake`; ışık, ayna, duman, tüy, kapı ışığı → `teleport`.
  Geçici deneme (kayıt değişmeden): `MOVES=shield,quake FURY=summon TIER=3 HP=5 node scripts/run.mjs scripts/bossbot.ts <şehir>` o şehrin boss'unu süreç içinde değiştirir.
  Genel çizim `game/bossFx.ts` (`drawBossAura`: kalkan, plaka ve ışık bağı, öfke ışığı; mermi türleri `minion`, `quake`); sesler `bossFx:*` (davulsuz).
  Yaratıklar (`minion`) halkadan ilk 0,28 sn'de yerden toprak saçarak çıkar (ilk yaratıkta "Üstlerinden Atla!" yazısı) ve şehre özgü çizilir (`drawMinion`: Kopenhag kurşun asker, Sevilla mantar,
  Quebec kardan adam…; tabeladaki "çırak/yavru" sözüne uyar). Yeni `summon` boss'u kendi yaratığını `drawMinion`'a ekler, yoksa yumuşak top çizilir.
- **İki yeni hamle: İkizler ve Kıskaç (21 Aralık 2026, kullanıcı: "boss yetenekleri ve hareketleri de iyileşsin").** Kural aynı; yalnız
  kaydında yazan boss'ta, yalnız kademe 2-3'te. Yerler işaretin başında kilitlenir, rastgelelik yok (kayıttaki tohum).

  | Hamle | İşaret | Saldırı | Güvenli cevap (tabelada söylenir) | Hangi fikre |
  |---|---|---|---|---|
  | `decoy` (İkizler) | 0,9 sn: yerde üç halka (sahanlıklı arenada ikisi sahanlığın iki yanında, altında değil: `Boss.perch`) | boss üç eşe ayrılır, havada yer değiştirir (`decoyLegs` 1/1/2 tur, tur başına ~1,1-1,3 sn), üçü birden halkalara iner; 3,0 sn yorgunluk | halkalardan çekil; **yerde gölgesi olan gerçektir**, ona bas. Sahteye basmak zararsızdır: dağılır, oyuncu seker | ayna, maske, fener, sikke, atom, hayalet, sürü |
  | `squeeze` (Kıskaç) | 1,0 sn (2. turda 0,8): iki uçta perde yarı saydam belirir, üstünde yön oku | oyuncuya yakın uçtan birinci, 1,1/1,0/0,9 sn sonra öbür uçtan ikinci ışık perdesi arenayı boydan boya geçer (105/125/145 px/sn); kademe 3'te ikinci tur ters sırayla | **alçağın (12 px, yukarı ok) üstünden atla, yükseğin (24 px yukarıda biter, üstü çizili yukarı ok ve yeşil geçit çerçevesi) altında yerde kal** | ışık, su duvarı, kapı, ayna, iki başlı canlı |

  Renk körü güvenli: ipucu gölge, yükseklik ve ok yönüdür, renk değil. Can çubuğu, yazı ("Gölgesi Olana Bas!") ve boss sözü ikizler
  varken arenanın ortasına asılır, yoksa gerçeği ele verir. Yakın uçtan başlama kuralı ("duran oyuncuya iki perde en az `squeezeGap` arayla
  varır") bozulursa kaçışsız örüntü doğar; test bekler. `squeeze` kademe 3'te can başına ~10 sn: listede en çok 3 hamle, can en çok 4.
  Kod: `bossTwins`, `popTwin` (sim, `touchBoss`'tan önce çağırır), `squeezeCurtains`; çizim `drawTwin` (`bossDraw.ts`), `curtainAt` (`bossFx.ts`).
  `Boss` sığ kopyalanır (`snapshot`): `twinFrom`/`twinTo` dizileri yerinde değiştirilmez, yenisi yazılır.
  **Tabela kalıbı:** "Üçe ayrılınca işaretli yerlerden çekil, inince yalnız gölgesi olana bas; sahtesi dağılır." / "When it splits into three,
  leave the marked spots, and once they land stomp only the one with a shadow; a fake just pops." · "İki uçtan ışık perdesi yürür: alçağın
  üstünden atla, yükseğin altından geç." / "Curtains of light march in from both ends: jump the low one, pass under the high one."
- **Arenayı kullanan dört hamle (23 Aralık 2026, kullanıcı: "çok farklı bosslar").** Kural aynı; yalnız kaydında yazan boss'ta, yalnız kademe 2-3'te.
  Dördü de hem `moves`ta hem `fury`de çalışır, sahanlık ya da özel arena istemez. Rastgelelik yok; hepsi `snapshot` ile geri yüklenir.

  | Hamle | İşaret | Saldırı (kademe 2 / 3) | Güvenli cevap (tabelada söylenir) | Yorgunluk | Hangi fikre |
  |---|---|---|---|---|---|
  | `skip` (Halat) | 1,1 sn: soluk halat başların üstüne kalkar, uçta iki kazık, boss'un üstünde vuruş sayısı kadar nokta | halat bütün zemini süpürür: ilk vuruş 0,9 sn'de, sonra 1,15 + 1,05 / 1,1 + 1,0 + 0,92 sn arayla (3 / 4 vuruş); vuruşta ±0,07 sn zeminin 8 px üstü yanar | arenada kaçacak yer yok: halat inerken **ritimle zıpla** (kısa zıplama da yeter) | 2,2 | halat, tel, ip, köprü teli, dalga, dans, sirk, liman |
  | `shadow` (Gölgen) | 1,0 sn: boss havalanır (135 px), oyuncunun ilk yerinde kesik çizgili zararsız silüet | silüet dolar ve oyuncunun izini 1,1 / 0,95 sn geriden aynen yürür (zıplamalar dahil), 3,4 / 4,0 sn; yürüyeceği yol noktalı | **durma**; geri dönünce gölgenin üstünden atla; bitince boss inip yorulur | 3,0 + düşüş | kukla, gölge oyunu, ayna, hayalet, gece, sis, film |
  | `snare` (Kapan) | 1,0 sn: arenanın %28 ve %72'sinde iki kapan yeri | kapanlar (24 px) kalır ve yakar; boss oyuncuya sıçrar (0,8 sn halka, son 0,45 sn kilitli, 0,6 sn uçuş, 54 px yay), en çok 3 / 4 kez; nişan alırken gövdesi zararsızdır | **kapanın yanında dur** (altın ayraç: merkezden 52 px), halka sabitlenince kaç: kapan boss'u yakalar | yakalanınca 3,0, yoksa 1,7 | av hayvanı, orman, ağ, örümcek, çöl, maden, hazine |
  | `rally` (Ralli) | geri çekilir (≤ 0,9 sn), 0,8 sn: elinde top, yerde yön okları (sonrakiler 0,55) | yerden tek top (10 px, 140 / 155 px/sn), 3 top; kademe 3 ilk dönen topu tutar, 0,65 sn işaretle hızlı (185) yollar | **üstünden atla** ya da **topa dash at**: geri sektirilen top boss'u hemen yorar (kademe 3'te ikinci dönüş) | sektirince 2,8, yoksa 1,9 | top, tenis, pelota, gülle, hindistan cevizi, spor, liman |

  Ölçü (4 can, dört bot, tek hamle): `skip` 22-28 sn, `shadow` 26-38, `rally` 26-41, `snare` 18-33 (Bakü kademe 3'te düşüşlerle 61'e dek); karışık listelerde insan paylı
  bot 25-42 sn. İyi eşleşme: `skip`+`snare` öfke `shadow`; `shadow`+`lunge` öfke `skip`; `rally`+`quake` öfke `snare`; `rally`+`decoy` öfke `shadow`.
  Kaçın: `snare` ile `lunge`/`hop` aynı listede (sıçrayış iki kez öğretilir), `skip` ile `squeeze` (ikisi de "zamanında zıpla"), `skip`+`teleport` (zayıf bot 107 sn, 4 düşüş).
  Kod: `skipBeats`/`skipRope`, `bossShadow` (iz `Boss.trail`, dizi yerinde değişmez), `clearTraps`, `bounceOrb` (sim dash'te çağırır); yakan bölge `bossZone`,
  mermi türleri `trap | orb | back`. Co-op: gölge birinci oyuncunun izidir, ikisini de yakar; halat bir oyuncu düşünce donmaz (yoksa yerde yapışıp eşi yakardı).
  Çizim `bossFx.ts` `skipAt`, `shadowAt`, `trapAt`/`trapReach`, `orbAt`. Bakmak için `node scripts/art/motion.cjs --ne=hamle --kim=<şehir> --hamle=skip,shadow,snare,rally`.
  **Tabela kalıbı:** "Halatı çevirince kaçma, yere inerken üstünden zıpla." / "When it swings the rope, do not run: jump as it comes down." ·
  "Gölgen bir saniye arkandan gelir: durma, dönerken üstünden atla." / "Your shadow follows a second behind: never stop, and jump over it when you turn." ·
  "Kapanın yanında dur, sana sıçrayınca kaç; kapan onu yakalar." / "Stand beside a trap and run when it leaps; the trap will catch it." ·
  "Topunun üstünden atla ya da dash atıp ona geri yolla." / "Jump over its ball, or dash into it to send it back."
- **Toslama ve sıçrayış oku (1 Ocak 2027, elle oynanan Kyoto).** İkisinde de gövde kızarıp çöker; işarette toslama yerde koşacağı yana, sıçrayış gövdenin iki yanında yukarı ok çıkarır (üstünde canlar ve "Uyandı" etiketi var) (`drawBossCues`, bütün boss'lar). Yeni hamlenin de yönü yazısız okunmalı: hamle kartı bir kez çıkar.
- **Gövde hissi (21 Aralık 2026, bütün boss'lar, yalnız görünüm).** `paintBoss`: işarette önce toplanma, sonra tutuş (`WINDUP` hamleye göre
  yaslanma), atışta kamçı gibi öne savrulma, inişte ezilip yaylanma (`landT`), yorgunlukta soluk soluğa sallanma, vurulunca titreme ve geri
  tepme, öfkeye geçişte şahlanma ve halka (`rageT`). Bu saatler süre ve teması etkilemez. Yatay ölçek 0,88-1,18, dikey 0,80-1,15 dışına
  çıkmaz. Bakmak için `node scripts/art/motion.cjs --ne=hamle --hamle=crush,pull` (gerçek `updateBoss` ile işaret, saldırı, yorgun, vurulma şeridi).
- **Zenginleşen eski boss'lar (21 Aralık 2026).** Yedi Orta/Zor boss aynı `charge+throw+hop` listesini paylaşıyordu, Adana'nın tek hamlesi vardı.
  Değişenler (`moves[0]` aynı): Adana `volley`, Hatay `swipe`, Konya `pull`, Mardin `swipe`, Karabük `crush`+`throw`, Kahramanmaraş `pull`,
  Manisa `decoy` (iki yüzlü sikke), Gümüşhane `quake` (maden göçüğü), Aksaray `summon` (yavru develer), Sakarya `sweep` (su dalgası).
- **Tabela cümlesi.** Her hamleyi tek kez ve cevabıyla söyle ("Toslarsa üstünden atla"); önce hamle listesi, sonra kademe cümleleri diye ikiye bölme.
- **Boss motoru yükseltmesi (18 Aralık 2026, kullanıcı: boss'ların görseli, mekaniği, yapay zekâsı ve gövde hareketi çok daha iyi olsun; "hep silah ateşi olmasın").**
  Kural aynı (işaret → saldırı → yorgunluk → üstüne bas); aşağıdakilerin hiçbiri bir süreyi eskisinin altına indirmez.
  - **Sıra ve ritim her denemede aynıdır (30 Aralık 2026, kullanıcı: "bazı boss'ların hareketleri çok tutarsız").** `pickMove`: her can için kayıttaki sıradaki hamle; vuruş kaçarsa **aynı
    hamle yinelenir**, böylece öğrenilir. Öfkeye giren boss önce `fury` hamlesini oynar, sonra sıraya döner. Tohumlu torba, uzaklığa ve duruşa göre seçim, rastgele işaret süresi
    kaldırıldı; geri getirme. `shield` ilk sıraya konmaz (`bossbot` uyandırmaz). Can 3 ve 4+ hamle olan boss'ta sondaki hamle görülmez: imza hamle `moves[0]`'dır.
    Yeni hamlelerin işareti sabit `BOSS.tell` (1,12) katıdır. Yüz çevirme `face()` ile: oyuncu gövdenin ortasına `faceDead` (10 px) kadar yakınken yön değişmez (dibinde zıplayan yolcuda
    sağa sola titriyordu); `b.dir`'i elle yazma. Deneme sayısı (`rot`) yalnız İkizler'de gerçeğin yerini değiştirir. Vurulunca boss oyuncudan ~10 px geri savrulur.
  - **Dört mermisiz hamle (yalnız kademe 2-3; Kolay şehirde kullanma).** Hiçbiri mermi değildir: gövde, kol/kuyruk bölgesi, çekim ya da yer çatlağı.

    | Hamle | İşaret | Saldırı | Güvenli cevap (`taunt`te söyle) | Hangi gövdeye |
    |---|---|---|---|---|
    | `lunge` | 1,0 sn çömelir; iniş halkası yerde, son 0,35 sn kilitli (kademe 3 iki kez, 0,7 sn işaret) | alçak (26 px) yayla halkaya atılır, gövdesi yakar | halkadan çekil; yay altından geçilir (gövde tabanı yerden 26 px yukarıda) | av hayvanı, kuş, yengeç, kedi |
    | `pull` | 0,9 sn nefes çeker, rüzgâr çizgileri boss'a akar, menzil kenarı yerde | menzilin dışındaki oyuncuya 70 px/sn yürür (`pullWalk`); 2,4 sn: boss merkezine 130 px içindeki oyuncu boss'a sürüklenir (34/42/50 px/sn; `pullRamp` 0,4 sn'de dolar, dibinde ×1,35'e dek güçlenir, hep koşudan yavaş; havada ×0,6; dash bağışık), boss'a değmek yakar; **sonra ısırık** (21 Aralık 2026, kullanıcı: "kendine çekme işi iyileşsin"): çekiş durur, 0,45 sn gövdenin iki yanında 26 px'lik kırmızı bölge, 0,25 sn yakar | koşarak uzaklaş (koşu 100 px/sn) ya da menzil dışına / sahanlığa çık; ısırığa kalan bölgeden çekilir ya da üstünden atlar | girdap, ağız, vantilatör, balina, hayalet, körük |
    | `swipe` | 0,8 sn kol/kuyruk geriye gerilir, bölge **vuruşun ineceği yerde** kırmızı | **Hep oyuncuya vurur (30 Aralık 2026, kullanıcı: "sağa sola vurmaları kötü").** Her vuruşta oyuncuya döner, yetişmiyorsa en çok `swipeStep` (44 px) adım atar; 12 px boy, 42/46/52 px'lik bölge 0,3 sn yakar, 2/2/3 vuruş (aralarında 0,6-0,65 sn işaret). Kademe 3'ün son vuruşu (`swipeSlam`) tam işaretlidir, yere saplanır, oyuncuya doğru **tek** yer dalgası yollar; işarette şevronlar bölgeden taşar. Vuruşun yayı `drawBossAura`'da çizilir: gövde kısa kalsa da nereye uzandığı görünür | bölgeden çekil ya da üstünden atla; sonda dalgayı atla | uzun kuyruk, kol, ejderha, ıstakoz, akrep, kürek |
    | `crush` | 0,95 sn yükselip yaslanır, dört çatlak şeridi yerde | boss kendi yerine çöker, iki yanına şeritler (32 px) 0,5 sn arayla açılır (2/2/3 şerit, 0,8 sn dikenli, `quake` dikeni) | boss kenarı ile ilk şerit arası (34 px) ve şeritler arası (48 px) boşlukta dur ya da atla | golem, heykel, dev, ayı, boğa, fil |

    Kod: `BOSS` sabitleri (`lunge*`, `pull*`, `swipe*`, `crush*`), `bossPull` (sim `moveX` ile uygular: duvar/sahanlık sığınak), `bossZone` (savurma ve ısırık bölgesi, `touchBoss`
    öldürür; `swipeReach` boyu, `swipeSlam` son vuruşu verir; ısırık `pull` hamlesinin `n` 1 evresi), `bossCues` (halka/şerit/bölge). Görünüm `bossFx.ts` (`drawBossCues`, `drawBossAura` rüzgâr çizgileri), ses `bossFx:lunge|pull|swipe|crush`.
    Tasarım: `crush` en az 8 karoluk arena ister; `pull` ile `shield` aynı listede ≤ 3 hamleyle kullanılmaz (`BOSS_TIME`). Hızlı deneme: `MOVES=lunge,swipe FURY=crush TIER=3 HP=5 node scripts/run.mjs scripts/bossbot.ts <şehir>`.
    `crush` işareti açılmamış şeritlerde saldırı boyunca kalır. Son savurmanın dalgası `swipeWave` (0,7) katı hızlıdır: bölgeden yeni kaçan dibinde doğan dalgayı görür. Yorgun boss'a tepeden inen basış iki yanda `stompSide` (14 px) payla sayılır.
    Kanıt `tests/boss.test.ts` "boss motoru" (sıra her denemede aynı, işaret ≥ 0,6, her yeni hamlenin izi); gözle: `node scripts/art/motion.cjs <png> --ne=hamle --kim=<şehir> --hamle=swipe` (ya da `summon`).
  - **Omurga ve gövde (ortak katman, `bossDraw.ts` `paintBoss` + `paintBody`).** Şehir çizimleri değişmedi; gövde ara tuvale çizilir ve ince
    yatay şeritlerle ekrana basılır, şeritler tabandan tepeye artan kaydırılır: **omurga bükülmesi** (`Fx.a1` gövde, `a2` baş). İşarette hamleye
    göre geriye yaslanma (`WINDUP`), saldırıda öne doğru savrulma ve sönümlü sallanma (takip hareketi), vuruşta geri tepme + beyaz parlama,
    yorgunlukta öne sarkan baş ve soluk mavi ton, öfkede (`furious`) kızıl ton + parlayan çatlaklar (şehir adından sabit) + hızlı soluk, gözbebeği
    oyuncuyu izler (`b.look`), taban gölgesi sağa uzanır. Ortak ışık: ılık üst bant ve serin sağ bant (düz yarı saydam, gradyan yok). Bükülme en çok
    gövde genişliğinin %30'u; hareket durumu (`since`, `look`, `lean`) yalnız görünümdür (`updateBoss` doldurur), süre/temas etkilemez.
    Yeni şehir çizimi bu katmandan otomatik yararlanır; `scripts/art/sheet.cjs` föyünde bakılır.
- **Atışların görünüşü (5 Aralık 2026).** Boss mermileri ön tamponda piksel top değil, ekran çözünürlüğünde boyalı vektör
  (`game/bossFx.ts` `drawBossShots`, `render.ts` `drawBossHD` çağırır): hızından türeyen iz (geçmiş konumlar, rastgelelik yok),
  yumuşak hale, saate bağlı dönen parıltı, düşeceği yerde büyüyen gölge; dalgalar zeminden kabaran tepe + köpük + ardında toz
  (karlı şehirde beyaz). Şehre özgü mermi rengi `SHOT` tablosunda (eskiden `render.ts` içinde koşullar). İşaret anında okunur hedef
  `drawBossCues` (kırmızı halka + aşağı ok, renk körü için `cbc`; yağmurda sütun şeridi; dalgada oklar). Çarpınca (`thud`) toz,
  küçük ışık halkası ve kıvılcım. Ok tuzağının oku ve havlu ön tamponda kalır.
- **Boss hafızası (5 Aralık 2026, kullanıcı).** Boss oyuncuyu hatırlar: kayıtta `bossLog` (şehir → `{ f dövüş, d düşüş, w yenme,
  l son yenişin ms'si, b en iyisi }`, `lib/bossMemory.ts`; bulutla birleşir: sayaçların büyüğü, en iyinin küçüğü, `cleanBossLog`).
  `Game.tsx`: koşunun ilk uyanışı `markMeet`, dövüşte düşüş `markFall` (renderer'ın `bossMemo.now` artar), yeniliş `markWin`
  (ilk uyanıştan geçen süre). Özel haritada tutulmaz. Laflar `game/bossLines.ts` `memoryLine`: ilk karşılaşmada şehrin kendi lafı;
  dövüşte düşüp dönene "Geri mi döndün?", "3. deneme, ha?", "Pes etmiyorsun, helal!"; yenmiş olana rövanş ("Rövanş zamanı!",
  "Geçen sefer 23 sn. Bu sefer yok!", "{ad} unutmaz!", "3 kez yendin. Yeter!"); yenememişe "Yine mi sen?", "7 kez düştün burada!";
  dövüşün ilk yorgunluğunda (3+ düşüşte) "Hadi, şimdi bas!" ya da (yenmiş, düşmemiş) "Yine mi yoruldum?!". Seçim sayılardan türer
  (rastgele değil). Adın üstünde etiket (`memoBadge`): İlk Karşılaşma · 3. Deneme · Rövanş · 2 Galibiyet · 4. Karşılaşma.
  Yalnız söz: süre ve temas değişmez. Kanıt `tests/bossMemory.test.ts`.
- **Hamle kartı (21 Aralık 2026).** Her hamle ilk kez başladığında (işaret anında) oyuncuya bir kez `game/tips.ts` `BOSS_TIPS` kartı çıkar: hamlenin adı ve güvenli cevabı (kalkanda "uzak uçta yanan plakaya bas", yürüyüşte "üstlerinden atla"). Tabela (`taunt`), koç ve kart aynı kuralı söyler; hamleyi değiştirirsen kartı da güncelle.
- Ad etiketi "İşareti Gör" kartlarının altına girmez: kartların gerçek alt kenarı `renderer.coachBottom` ile çizime gelir, boss oraya değiyorsa etiket altına iner.
- Zorluk üç şeyle ayarlanır: `speed`, `hp` ve **kademe** (`tier`; şehrin etiketine uyar, test bekler). Can artırmak boss'u
  zorlaştırmaz, yalnız uzatır: zorluk kademeden gelir. Kademe 1 (Kolay) hareketleri yalın oynar ve her yaştan
  oyuncu içindir (izi `tests/boss.test.ts` içinde sabitlenmiştir). 16 Kasım 2026'dan beri kademe 1 yalnız Kolay şehirlerde;
  Orta şehirler kademe 2, Zor ve Çok Zor kademe 3 (kullanıcı kararı: boss'lar zorlaşsın). Kademe 2 ve 3 aynı hareketleri sertleştirir:

  | Hareket | Kademe 2 (Orta) | Kademe 3 (Zor, Çok Zor) |
  |---|---|---|
  | `throw` | Öngörülü nişan: oyuncunun durduğu yere değil, hızıyla (en çok koşu hızı; dash sayılmaz) varacağı yere atar; dört atış | Salvo başına iki mermi (durduğu yere + varacağı yere), dört salvo; sırayla yüksek (altından koşulur) ve alçak (üstünden atlanır) |
  | `hop` | İniş yeri oyuncunun gideceği yere göre seçilir; dört sıçrayış | Aynısı + her iniş iki yana şok dalgası yollar |
  | `charge` | Bekleme 0,65 sn (kademe 1: 0,9), hız 195 (150) | Hız 175; duvarda yorulmaz, 0,5 sn işaretle dönüp bir kez daha toslar, ikinci çarpışta yorulur |
  | `dive` | İşaret sürerken oyuncuya hafifçe kayar (26 px/sn), işaretin son 0,2 sn'sinde (`BOSS.diveLock`) ve dalarken yeri sabittir; inişte iki yana şok dalgası | Aynısı + iki dalış (ikincisinden önce 0,5 sn işaret) |
  | `burrow` | Çıkınca iki yana savurur | Önce bir delikte sahte kabarır (0,6 sn), sonra oyuncuya en yakın başka delikte gerçek işaretle (0,75 sn) çıkar; iki yana savurur |
  | Son can | Öfke: hamleler arası bekleme 1,25 kat kısalır (`rush`) | Aynısı |

  **Atış (30 Kasım 2026, kullanıcı: atış kısa kalıyor, boss takılıyor):** mermi arenanın her yerine varır. Yatay hız
  190 px/sn'yi (alçakta 300) aşacaksa uçuş süresi uzar (en çok 1,5 kat; `airFor`), öngörü bu süreyle birlikte hesaplanır
  (`aim`). Kademe 3'te uzak atışın fazladan uçuşu kadar sonraki salvo gecikir: yüksek mermi inmeden alçak salvo çıkmaz.
  Düşeceği yer yerde büyüyen gölgeyle gösterilir, düşünce toz kalkar (`thud` olayı). Atmadan önce çekileceği köşe
  hamlenin başında seçilir; oyuncu o yana geçerse en çok iki kez döner, sonra olduğu yerden atar, en geç 4,5 sn'de atar
  (eskiden köşe her karede seçiliyor, ortada gidip gelen oyuncuda boss hiç atmıyordu). Boss hiçbir hamlede oyuncunun
  üstüne yürüyerek çekilmez.
  **Öfke anı** (30 Kasım 2026): kademe 2-3'te boss öfkeye girdiği vuruşta `bossRage` olayı: "Öfkelendi!" yazısı, kırmızı kıvılcım,
  sarsıntı, pes uğultu. Yalnız işarettir, süreleri değiştirmez (0,7 sn ek bekleme denendi, botların dövüş akışını bozdu).
  Toslamadan önce boss'un geri çekilip yer açması da denendi, kademe 3 toslamada botların ölümünü artırdığı için kaldırıldı.
  **İki boss'lu arena** (Çifte Boss Rush, Co-op Boss Kapışması; 30 Kasım 2026): biri işaret verip saldırırken öbürü yeni hamleye
  başlamaz, en çok 1,5 sn sırasını bekler (`updateBoss` `rival`, `BOSS.turnWait`); bekleyen olduğu durumda kalır, yorgunsa
  basılır.
  Dalga yola çıkmadan 0,2 sn yerinde kabarır, o sırada yakmaz (`waveRise`, 1 Ocak 2027; yakındaki oyuncu görüp zıplasın). Şok dalgası yeni bir mermi türü değildir: yerden giden, hafif yerçekimiyle yere gömülüp sönen alçak mermidir (ömrü ~0,6 sn,
  menzili ~80 px): üstünden atlanır ya da uzakta durulur, bir sonraki inişten önce söner.
- **Alt sınırlar (her kademede):** ilk işaret en az 0,6 sn (`BOSS.warnMin`); zincirin sonraki hamlesinden önce en az
  0,45 sn (`BOSS.chainMin`); kademe 2-3'te yorgunluk en az 1,6 sn (`BOSS.tiredMin`). Öfke son iki canda (dört canlıda). Öfke işareti ve yorgunluğu kısaltmaz.
  Kaçışsız örüntü olmaz: aynı anda hem atlanması hem altından geçilmesi gereken iki şey, köşeye sıkıştıran tek hamle yok;
  her saldırının güvenli bir cevabı bulunur. `taunt` kademe davranışını da söyler ("duvardan sekip bir daha gelir").
- Kanıt: `node scripts/run.mjs scripts/bossbot.ts <şehir>` + `tests/boss.test.ts`. Dört bot da yenmeli: tam görüşlü bot ve zayıf oyuncu
  botu (güvenli cevap var), **insan paylı** bot ve zayıfı (`sight: 'telegraph'`: yalnız gösterilmiş işaretin sonucunu
  öngörür, yeni işarette ileri oynatma kesilir, kararı 0,15 sn geç uygular). Kademe 1'de insan paylı bot en çok iki kez
  düşer (test bekler); kademe 3'te birkaç düşüş beklenen şeydir.
- Her boss'un üç lafı vardır (`game/bossLines.ts`: uyanınca, yorulunca, basılınca; TR + EN, kısa, şehre özgü, komik).
  Yeni boss lafsız eklenmez. Nasıl yenileceğini üç yer söyler ve üçü de aynı kuralı anlatır: arenadaki tabela (`taunt`),
  boss uyanınca çıkan üç adım (İşareti Gör → Saldırıdan Kaç → Yorulunca Üstüne Bas) ve yorgunken üstündeki "Şimdi Bas!" oku.
- Komedi çizimdedir (yorulunca dil dışarı, ter; vurulunca ezilme; yenilince beyaz bayrak), kuralda değil: süreler ve temas değişmez.

## CLAUDE.md'den taşınanlar (26 Kasım 2026)

**Boss değiştirmek.** `game/boss.ts` (BOSSES: can, hareket sırası, hız; BOSS: süreler) → `node scripts/run.mjs scripts/bossbot.ts <id>`
(bot ve zayıf oyuncu botu yenmeli). Çizimi `game/bossDraw.ts`. Kural her şehirde aynı kalsın: işaret → saldırı → yorgunluk → üstüne bas.
Zorluk kademeyle gelir (yukarıdaki kademe tablosu).

## Ortak canlılık ve mermi dili (5 Aralık 2026, görsel revizyon)

- Ortak canlılık `bossDraw.ts` `paintBoss`tadır, şehir çizimi tekrar etmez: nefes (bekleme, uyku), kalan süreyle artan gerilme
  ve titreme (işaret), hıza göre uzama/ezilme (saldırı), çökme ve son 0,35 saniyede toparlanma (yorgunluk: pencere kapanıyor),
  ~0,16 saniye beyaz parlama + ezilme (vurulma), parlama + halka + toz + yıldız (yenilme). Ezilme/uzama en çok ~%13: görünen
  gövde çarpışma kutusundan kopmaz.
- Beyaz parlama `filter` ile değil, tek ortak ara tuvalde `source-atop` ile yapılır ve yalnız parlama süresince çalışır.
- Her boss mermisi, şehir rengi ne olursa olsun, tehlike kırmızısı (`cbc`) halka taşır (düşmanın kırmızı halesiyle aynı dil);
  iz merminin gerçek yolunu (hız + yerçekimi) izler. Düşüş yerinde ve işaret hedefinde dıştan içe daralan halka "buraya
  düşecek" der. Temas, süre ve konum çizimden bağımsızdır (`bossFx.ts` yalnız görünüm).
