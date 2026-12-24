import { talk, type Talk } from './types'

/** İkinci defter, ilk yarı: Rize, Artvin, Kars, Bitlis, Ağrı, Giresun */
export const DEFTER2A: Record<string, Talk> = {
  'Çaycı Hamdi Amca': talk(
    ['Hoş geldun evlat! Çay kaynayan suyla değil, dinlenmiş suyla demlenir; sen de yorgunsan otur dinlen.', 'Welcome, child! Tea is brewed not with boiling water but with rested water; if you are tired, sit and rest.'],
    [
      [['Çay neden ince belli bardakta içilir?', 'Why is tea drunk from a slim-waisted glass?'], ['Rengi görünsün, sıcaklığı parmağa vursun diye. Tavşan kanı dediğimiz kızıllık ancak ince bardakta konuşur. Çay önce göze, sonra dile hitap eder.', 'So the colour shows and the heat touches the finger. The redness we call rabbit’s blood speaks only in a slim glass. Tea appeals first to the eye, then to the tongue.']],
      [['Kaç bardak içiyorsun bir günde?', 'How many glasses do you drink in a day?'], ['Saymak ayıp! Ama bir keresinde bardağı doldururken uyuyakalmışım, çay taşmış, bardak da sinirlenmiş. O günden beri ben saymıyorum, bardak sayıyor.', 'Counting is rude! But once I fell asleep while filling, the tea overflowed and the glass got cross. Since then I do not count, the glass does.']],
      [['Yağmurlu havada çay içmek neden bu kadar güzel?', 'Why is tea so lovely in rainy weather?'], ['Dışarısı ıslakken sıcak bir odanın kıymeti artar. Rize’de yağmur bir düşman değil, bir hocadır; sabır ve şükür öğretir.', 'When it is wet outside, a warm room is worth more. In Rize rain is not an enemy but a teacher; it teaches patience and thanks.']],
    ],
    [['Çaycının Defteri', 'The Tea Maker’s Page'], ['Üç yaprak, yağmur ve zaman; çayın bütün sırrı bu. Defterine yaz: iyi bir şeyi beklemek, onu iki kere sevmektir. Rize’de çay bir içecek değil, bir buluşma bahanesidir.', 'Three leaves, rain and time; that is all of tea’s secret. Write it down: to wait for a good thing is to love it twice. In Rize tea is not just a drink but an excuse to get together.']],
  ),
  'Çay Toplayıcısı Nazmiye Teyze': talk(
    ['Selam yavrum, küfem ağır ama kalbim hafif! Sen yamaçta dikkatli yürü, yağmur taşı kaygan eder.', 'Hello dear, my basket is heavy but my heart is light! Walk carefully on the slope, rain makes stones slippery.'],
    [
      [['Çay yaprağı nasıl toplanır?', 'How are tea leaves picked?'], ['İki yaprak bir tomurcuk; fazlası acı, azı tatsız. Gözün çabuk, elin hafif olacak. İlk yıl hep fazla koparırdım, çay da bana küserdi.', 'Two leaves and a bud; more is bitter, less is tasteless. You need a quick eye and a light hand. My first year I always picked too much and the tea sulked.']],
      [['Sırtındaki küfe seni hiç yere devirmedi mi?', 'Has the basket on your back never knocked you over?'], ['Bir kere dereye yuvarlandım, küfe önde ben arkada! Çay yaprakları suda yüzdü, ben de arkalarından “durun, durun” diye koştum.', 'Once I tumbled into the stream, basket in front, me behind! The tea leaves floated and I ran after them crying “stop, stop.”']],
      [['Yağmur dinmeyince yorulmuyor musun?', 'When the rain never stops, do you not tire?'], ['Yağmur bizim işçimiz; çayı o büyütür. Yorulmak, çalışanın hakkıdır. Akşam eve gelince çorba kaynıyorsa bütün yorgunluk unutulur.', 'The rain is our labourer; it grows the tea. Tiredness is a worker’s right. When I come home and soup is simmering, all weariness is forgotten.']],
    ],
    [['Teyzenin Defteri', 'The Tea Picker’s Page'], ['Zor iş, birlikte yapılınca yarıya iner. Yamaçta sırt sırta çalışırız. Defterine yaz: yoldaş, yükün yarısıdır. Rize’de herkes birbirinin küfesine bir yaprak koyar.', 'Hard work halves when done together. On the slope we work back to back. Write it down: a companion is half the load. In Rize everyone puts a leaf into each other’s basket.']],
  ),
  'Arıcı İsmet Amca': talk(
    ['Gel evlat, yavaş ol; arılar hızlı hareketi sevmez. Burada insan da arı gibi uyumlu çalışmalı.', 'Come, child, slow down; bees dislike quick movement. Here people too must work in harmony, like bees.'],
    [
      [['Macahel balının sırrı nedir?', 'What is the secret of Macahel honey?'], ['Dağ çiçekleri, temiz hava ve el değmemiş yamaçlar. Arı en güzel çiçeği bulur, biz sadece kovanı yerinde tutarız. Kaşığı ağzına atınca bütün yamacı tatmış olursun.', 'Mountain flowers, clean air and untouched slopes. The bee finds the finest blossom, we only keep the hive in place. One spoonful and you have tasted the whole hillside.']],
      [['Arılar seni hiç sokmuyor mu?', 'Do the bees never sting you?'], ['Sokuyor ama zarif sokuyor! Her sokuşta bir ders veriyorlar: “yavaş ol, nazik ol.” Kırk yıldır aynı dersten kalıyorum.', 'They sting, but elegantly! With each sting a lesson: “be slow, be gentle.” I have been failing the same class for forty years.']],
      [['Kovan nasıl bu kadar düzenli çalışıyor?', 'How does a hive work so orderly?'], ['Herkes görevini bilir, kimse kimsenin işini küçük görmez. Köyde öyle bir düzen kuramadık, ben ona yanarım.', 'Everyone knows their duty, none belittles another’s work. We never managed such order in the village, and that is what gets me.']],
    ],
    [['Arıcının Defteri', 'The Beekeeper’s Page'], ['Bal bir günde olmaz, koca bir yaz ister. Defterine yaz: bir arının ömrü bir kaşık bala yetmez, kavanozu hep birlikte doldururlar.', 'Honey is not made in a day, it takes a whole summer. Write it down: one bee’s life is not enough for a spoonful; they fill the jar together.']],
  ),
  'Yaylacı Nazife Teyze': talk(
    ['Hoş geldin yavrum! Yayla havası ciğere iyi gelir, ama sen önce bir ayran iç; ben getirdim, soğuk.', 'Welcome dear! Highland air is good for the lungs, but first drink an ayran; I brought it, it is cold.'],
    [
      [['Yaylaya çıkış nasıl olur?', 'How does the move to the highlands go?'], ['Bütün aile, hayvanlar, çaydanlık, hatta kedi. Yola sabah çıkarız, akşama varırız. Dağda yol yoktur, ayak vardır; ayağını sevmeyen yaylacı olamaz.', 'The whole family, animals, kettle, even the cat. We set out in the morning, arrive at evening. In the mountains there is no road, only feet; whoever does not love their feet cannot live on the pasture.']],
      [['Yağız gerçekten üç boğayı yendi mi?', 'Did Yağız really beat three bulls?'], ['Hepsini yenmedi, ikisini yendi, üçüncüsü çekilmişti. Ama ben anlatırken hep üç oluyor. Hikâyenin de tuzu biberi olur.', 'He did not beat them all, he beat two, the third withdrew. But when I tell it, it is always three. A story needs its salt and pepper too.']],
      [['Yayla sizin için ne ifade ediyor?', 'What does the high pasture mean to you?'], ['Özgürlük. Bulut yanımda yürür, yıldız yayla evimin penceresinden bakar. Ovada insan telaşla yaşar, yaylada yaşadığını hisseder.', 'Freedom. Clouds walk beside me, stars peer in at my cabin window. In the lowlands people live in haste, in the highlands they feel alive.']],
    ],
    [['Yaylacının Defteri', 'The Pasture Woman’s Page'], ['Dağ, ona saygı gösterene yol açar. Defterine yaz: yükünü hafifletmek için bazen yükselmek gerek. Artvin’de bulut bile komşudur; kapıya uğrar, selam verir.', 'The mountain opens the road to whoever respects it. Write it down: to lighten a load you sometimes must rise. In Artvin even clouds are neighbours; they call at the door and say hello.']],
  ),
  'Peynirci Adem Usta': talk(
    ['Hoş geldin evlat! Gravyer sabırla olgunlaşır; benim tezgâhımda zaman her tekere biraz tat bırakır.', 'Welcome, child! Gruyère ripens with patience; at my stall time leaves a little flavour in every wheel.'],
    [
      [['Gravyer neden mahzende bekletilir?', 'Why is gruyère aged in a cellar?'], ['Serin, sabit, sessiz bir yer ister. Teker her gün çevrilir, tuzlanır, dinlenir. Peynir de insan gibi: sakin ortamda olgunlaşır.', 'It wants a cool, steady, quiet place. The wheel is turned daily, salted, rested. Cheese, like a person, ripens in a calm setting.']],
      [['Kar üstüne düşen peynir dilimini yersen ne olur?', 'What if I eat the cheese slice that fell on the snow?'], ['Bir şey olmaz, kar peyniri bozmaz. Zor olan yemek değil, yuvarlanan dilimin peşinden koşmak!', 'Nothing happens, snow does not spoil cheese. Eating it is easy; running after a rolling slice is the hard part!']],
      [['Kars’ın peyniri size ne ifade ediyor?', 'What does Kars’s cheese mean to you?'], ['Bütün günümü: sabah süt, akşam peynir, kışın kalabalık bir sofra. Bir peynirin ardında yüz inek ve yirmi çoban var; hepsine saygım var.', 'My whole day: milk in the morning, cheese in the evening, a crowded table in winter. Behind a cheese stand a hundred cows and twenty shepherds; I respect them all.']],
    ],
    [['Peynircinin Defteri', 'The Cheesemaker’s Page'], ['Peyniri mahzene koy, kapıyı kapat, bekle. Defterine yaz: ne kadar olgunlaşırsan o kadar tat verirsin. Kars’ta kış da bir ustadır; sabırlıya hep bir ödül bırakır.', 'Put the cheese in the cellar, close the door and wait. Write it down: the more you ripen the more flavour you give. In Kars winter too is a master; it always leaves a reward for the patient.']],
  ),
  'Kayakçı Melek': talk(
    ['Selam! Karın sesini dinle: gıcırdarsa soğuk, fısıldarsa yumuşak. Sen hangi sesi bekliyorsun?', 'Hi! Listen to the snow: if it creaks it is cold, if it whispers it is soft. Which sound are you waiting for?'],
    [
      [['Sarıkamış’ta kayak neden bu kadar özel?', 'Why is skiing in Sarıkamış so special?'], ['Kar toz gibi hafif; ormanlar sessiz, dağ uzun. Kayarken kendi nefesinden başka ses duymazsın.', 'The snow is light as powder; the forests are quiet, the mountain long. As you glide you hear nothing but your own breath.']],
      [['Hiç kafa üstü düştün mü?', 'Ever fall head first?'], ['Ah! Bir kere ağaca doğru kaydım; çekilir sandım, çekilmedi! Üstüme bütün karını döktü, kardan adama döndüm. Hocam da yardım edeceğine fotoğrafımı çekti.', 'Oh! Once I slid toward a tree; I thought it would move, it did not! It dropped all its snow on me and I became a snowman. My instructor took a photo instead of helping.']],
      [['Kayak size ne öğretti?', 'What did skiing teach you?'], ['Denge ve sabır. Hızlanmadan önce yavaşlamayı, düşünce kalkmayı. Kayan, düşmeyi de öğrenmeli; düşmeyi bilen çabuk kalkar.', 'Balance and patience. To slow before speeding, to rise after falling. A skier must learn to fall too; one who knows how to fall rises fast.']],
    ],
    [['Kayakçının Defteri', 'The Skier’s Page'], ['Buzda fren yoktur, kenara gelmeden yavaşla. Defterine yaz: hızlı gitmek değil, doğru yerde yavaşlamak ustalık. Kars’ta kar yağınca kimse eve kapanmaz, dağa çıkar.', 'There are no brakes on ice; slow down before the edge. Write it down: not going fast but slowing at the right place is mastery. When it snows in Kars nobody stays in; they head for the mountain.']],
  ),
  'Büryancı Ferit Usta': talk(
    ['Hoş geldin evlat! Büryan kuyunun derinliğinde yavaş pişer; sen de aceleden uzak dur.', 'Welcome, child! Büryan cooks slowly in the depth of the pit; keep away from haste yourself.'],
    [
      [['Büryan nasıl pişer?', 'How does büryan cook?'], ['Oğlak kuyuya asılır, odun ateşinin közünde buharla ağır ağır pişer. Et kemikten kendiliğinden ayrılır; lezzet, beklemenin ödülüdür.', 'The young goat hangs in the pit and cooks slowly in steam over the embers of a wood fire. The meat parts from the bone by itself; flavour is the reward of waiting.']],
      [['Rüzgâr tabağı kaleye uçurdu demişsin, gerçekten mi?', 'You said the wind blew a plate to the castle, really?'], ['Uçurdu ya! Arkasından bağırdım, dönüp bakmadı bile. Bitlis’in rüzgârı büryanın kokusunu alınca kimseyi dinlemez.', 'It sure did! I shouted after it and it did not even look back. Once the Bitlis wind smells büryan, it listens to nobody.']],
      [['Bitlis’in mutfağı size ne anlatıyor?', 'What does Bitlis’s cuisine tell you?'], ['Dağ soğuk olunca sofra sıcak olur. Kapıdan kim girse tabağı hazırdır. Yemek, burada sevgiyi söylemenin yoludur.', 'Where the mountains are cold the table is warm. Whoever walks in finds a plate waiting. Here food is a way of saying love.']],
    ],
    [['Büryancının Defteri', 'The Büryan Cook’s Page'], ['Ağır ateşte pişen şey, ağırbaşlı olur. Defterine yaz: bir şeyi sevdiğin kadar beklemeyi de sev. Bitlis’te en güzel tabak hep misafire ayrılır.', 'What cooks on slow fire becomes dignified. Write it down: love waiting as much as the thing you love. In Bitlis the finest plate is always kept for the guest.']],
  ),
  'Taş Ustası Celal Amca': talk(
    ['Hoş geldin evlat! Ahlat taşı yumuşak görünür ama zamana meydan okur; sen de ona dokun, tanış.', 'Welcome, child! Ahlat stone looks soft but defies time; touch it, make its acquaintance.'],
    [
      [['Ahlat taşı neden bu kadar işlenebilir?', 'Why is Ahlat stone so workable?'], ['Volkanik, gözenekli; ocaktan çıkarken yumuşaktır, havayla sertleşir. Selçuklu ustaları dantel gibi işlemiş, taş sanki kumaş.', 'Volcanic and porous; soft when quarried, hardening in air. Seljuk masters worked it like lace, as if the stone were cloth.']],
      [['Taşa kızınca ne yapıyorsun?', 'What do you do when you get cross with the stone?'], ['Çay içerim, geri dönerim; taş hâlâ orada, ben hâlâ kızgın. Sonra birbirimize bakıp gülümseriz, çünkü ikimiz de sabırlıyız.', 'I drink tea and come back; the stone is still there, I am still cross. Then we look at each other and smile, since we are both patient.']],
      [['Mezar taşlarının işlemesini anlatır mısınız?', 'Would you tell me about the carving on the tombstones?'], ['Her biri bir ağaç, bir yıldız, bir dua. Usta taşa ölenin adını yazmış, yanına kendi saygısını da işlemiş.', 'Each is a tree, a star, a prayer. The master wrote the name of the dead and carved his own respect beside it.']],
    ],
    [['Taşçının Defteri', 'The Stonemason’s Page'], ['Yumuşak taş, sert yıllara dayanır. Defterine yaz: sertlik değil, uyum dayanıklılık verir. Bitlis’te taştan taşa atlayan, ayağının altındakine güvenmeyi öğrenir.', 'Soft stone endures hard years. Write it down: not hardness but harmony gives endurance. In Bitlis whoever leaps from stone to stone learns to trust what is underfoot.']],
  ),
  'Halıcı Zozan Teyze': talk(
    ['Selam yavrum, otur! Tezgâhın sesi sabrın sesidir; dinle, bir şey öğreneceksin.', 'Hello dear, sit! The sound of the loom is the sound of patience; listen, you will learn something.'],
    [
      [['Kilimdeki desenler ne anlatır?', 'What do the patterns in a kilim tell?'], ['Her desen bir niyet: kuş, göz, su, ana. Dokuyan kadın söyleyemediğini dokur; deseni bilen okur. Kilim, sözsüz bir mektuptur.', 'Every pattern is an intention: bird, eye, water, mother. The weaver weaves what she could not say; whoever knows the pattern can read it. A kilim is a wordless letter.']],
      [['Kilim rüzgârla uçup damda bulunmuş, nasıl olur?', 'The kilim flew off and was found on a roof, how?'], ['Rüzgâr sanat sever; belki bir halıcıya selam vermek istedi. Ya da damdaki kedi kendine minder aradı. Her ikisi de mümkün, sen karar ver.', 'The wind loves art; perhaps it wanted to greet a weaver. Or a cat on the roof wanted a cushion. Both possible, you decide.']],
      [['Bu zanaatı kızlarınıza öğretiyor musunuz?', 'Do you teach this craft to your daughters?'], ['Evet; önce izlerler, sonra ilk sırayı dokurlar. İlk sıra hep yamuktur; ama onu sökmemek, yanlışlarla barışmayı öğretir.', 'Yes; first they watch, then weave the first row. The first row is always crooked; but leaving it teaches peace with mistakes.']],
    ],
    [['Halıcının Defteri', 'The Weaver’s Page'], ['Kilim bir günde değil, mevsimde dokunur. Defterine yaz: sıra sıra dokunan iş en sağlamıdır. Ağrı’da rüzgâr ne kadar sert eserse eser, iyi dokunmuş bir kilim yerinden kalkmaz.', 'A kilim is woven not in a day but in a season. Write it: work done row by row is the strongest. In Ağrı, however hard the wind blows, a well-woven kilim does not budge.']],
  ),
  'Kavalcı Bedirhan Amca': talk(
    ['Hoş geldin yavrum! Sürüyü yamaca çıkarırken kaval çalarım; sen de sesi duyarsan dur ve dinle.', 'Welcome, dear! I play the kaval while taking the flock up the slope; if you hear it, stop and listen.'],
    [
      [['Kaval nasıl çalınır?', 'How is the kaval played?'], ['Uzun bir boru, bir sıra delik, bir de nefes. Sert üflersen çığlık atar, yumuşak üflersen şarkı söyler. Sinirliysen hiç alma eline, hemen belli eder.', 'A long pipe, a row of holes, one breath. Blow hard and it screams, soft and it sings. If you are angry, don’t even pick it up; it gives you away at once.']],
      [['Koyunlar çaldığını beğeniyor mu?', 'Do the sheep like your playing?'], ['En çok kuzular! Kaval başlayınca etrafıma toplanıyorlar. Büyük koçlar ise bazen bağırıyor, ama bence şarkıya eşlik ediyorlar.', 'Most of all the lambs! When the kaval starts they gather around me. The big rams sometimes bellow, but I think they are joining the song.']],
      [['Dağ sizin için ne ifade ediyor?', 'What does the mountain mean to you?'], ['Hem öğretmen hem baba. Sert eser ama doğru eser; ona saygı gösterene yol açar. Sürüyle yürürken dağı çiğnemem, onunla yürürüm.', 'Both teacher and father. It blows hard but truly; it opens the way to whoever respects it. Walking with the flock I do not trample the mountain, I walk with it.']],
    ],
    [['Kavalcının Defteri', 'The Piper’s Page'], ['Rüzgârın sert estiği yerde ses, daha uzağa gider. Defterine yaz: sesini duyurmak istiyorsan rüzgârı arkana al. Ağrı’da dağın rüzgârı ezgiyi uzağa taşır, atlayışı kısaltır; hesaba kat.', 'Where the wind blows hard, sound travels farther. Write it down: if you want to be heard, put the wind behind you. In Ağrı the mountain wind carries a tune far but cuts a leap short; take it into account.']],
  ),
  'Kirazcı Nesrin Abla': talk(
    ['Gel gel, bir tane at ağzına! Giresun’da kiraz dalında yenir, sepete girince tadı değişir, bil bakalım neden?', 'Come, pop one in your mouth! In Giresun cherries are eaten on the branch; in the basket the taste changes, guess why?'],
    [
      [['Kiraz neden bu kadar çabuk bozulur?', 'Why does cherry spoil so quickly?'], ['Nazlıdır, ince kabuklu ve su dolu. Dalında yaşar, elden ele gidince kırılır. Acele edersen ezersin, usul gidersen ödüllendirir.', 'It is dainty, thin-skinned and full of water. It lives on the branch and bruises passing hand to hand. Hurry and you crush it, go gently and it rewards you.']],
      [['Tabaklar rüzgârla savrulduysa niye üzülmüyorsun?', 'If the plates were blown off by the wind, why are you not upset?'], ['Üzülüyorum ama kiraz gibi kısa sürüyor! Hem rüzgâr hepsini götürmemiş; kaleye bir tabak bırakmış, sanki bana “hâlâ buradayım” diyor.', 'I am upset but it is short-lived like cherries! And the wind did not take them all; it left a plate at the castle, as if saying “I am still here.”']],
      [['Kiraz mevsimi size ne anlatıyor?', 'What does cherry season tell you?'], ['Kısa ama tatlı olanın değerini. Bir ay süren bir bayram; bahçeler kırmızı, köylüler gülümser. Bütün yıl sürse kimse yolunu gözlemezdi.', 'The worth of what is short but sweet. A month-long festival; orchards red, villagers smiling. If it lasted all year, nobody would wait for it.']],
    ],
    [['Kirazcının Defteri', 'The Cherry Seller’s Page'], ['Güzel şeyler çabuk geçer, bu yüzden dikkatle yaşa. Defterine yaz: her mevsimin bir tadı var, onu zamanında ye. Giresun’da kiraz da, an da dalından yenir.', 'Beautiful things pass quickly, so live them carefully. Write it down: every season has a taste, eat it in time. In Giresun both cherries and moments are eaten from the branch.']],
  ),
  'Fındıkçı Mustafa Dayı': talk(
    ['Selam yolcu! Yamaç dik, bahçe yüksek; dikkat et, fındık gibi küçük bir şey de insanı düşürebilir.', 'Hello, traveller! The slope is steep, the grove high; take care, even something small as a hazelnut can make you slip.'],
    [
      [['Dik yamaçta fındık nasıl toplanır?', 'How are hazelnuts picked on a steep slope?'], ['Duvardan duvara tutunarak; bir ayak taşta, bir el dalda. Kuşaklardır böyle toplarız. Yamaç dik ama alışığız, ayağımız yolu bilir.', 'Holding from wall to wall; one foot on a stone, one hand on a branch. We have picked so for generations. The slope is steep but we are used to it; our feet know the way.']],
      [['Taş duvarın bir yeri sahteymiş, doğru mu?', 'Is a part of the stone wall fake, is that so?'], ['Ben bir şey demedim, yalnız taşların da kendi sırları olduğunu söylerim. Aklı olan yolcu duvara dokunur; dokunan da bir şey bulur.', 'I said nothing, I only say stones too have secrets. A wise traveller touches the wall, and whoever touches it finds something.']],
      [['Bu bahçeler kaç yıllık?', 'How old are these groves?'], ['Dedemin dedesi de burada toplardı. Her ağaç bir şahit, her duvar bir kuşak. Bahçe büyüklerin hatırasıdır.', 'My grandfather’s grandfather picked here too. Every tree a witness, every wall a generation. The grove is the memory of elders.']],
    ],
    [['Fındıkçının Defteri', 'The Hazelnut Grower’s Page'], ['Merak, küçük kapıları açar. Defterine yaz: bir yerde bir şey sana tuhaf geliyorsa dokun, bak. Giresun’da duvar bile bir sır saklar; yalnız bilene söyler.', 'Curiosity opens small doors. Write it down: if something strikes you as odd, touch it, look. In Giresun even a wall hides a secret; it tells only those who know to ask.']],
  ),
}
