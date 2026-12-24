import { talk, type Talk } from './types'

/** Marmara, Ege ve Akdeniz'in batısı: İstanbul, Edirne, Kocaeli, Bursa, Eskişehir, Çanakkale, İzmir, Antalya */
export const BATI: Record<string, Talk> = {
  'Simitçi Hasan Amca': talk(
    ['Gel bakalım {rol}, tepsi sıcak! Kırk yıldır aynı iskelede satarım; martılar bile beni tanır.', 'Come on, {rol}, the tray is hot! Forty years at the same pier, and even the gulls know me.'],
    [
      [['Simit neden bu kadar çok susamlı?', 'Why so much sesame on a simit?'], ['Susam kokusu uzaktan çağırır evladım. Pekmeze batırılır, fırına öyle girer; parlaklığı ondandır.', 'The smell calls from far away, my child. It gets dipped in molasses before the oven; that is where the shine comes from.']],
      [['Martılara pay ayırıyor musun?', 'Do you save a share for the gulls?'], ['Ayırmıyorum, onlar kendi payını alıyor! Geçen gün biri sepetten bütün bir simidi kaptı, bir de dönüp baktı bana.', 'I do not, they take their own! Last week one grabbed a whole simit from the basket and then turned to look at me.']],
      [['Bu iskelenin hikâyesini sorsam anlatır mısınız?', 'Would you tell me this pier’s story?'], ['Vapur düdüğü benim saatimdir evladım. İlk vapur sabahın ilk simidini yedirir, son vapur son çayı. Aradakiler hep misafir.', 'The ferry horn is my clock, my child. The first boat brings the first simit of the day, the last one brings the last tea. Everyone between is a guest.']],
    ],
    [['Simitçinin Defteri', 'The Simit Seller’s Page'], ['Defterine yaz, hep sabah bir simit ye. İstanbul’u en iyi iskelede, elinde sıcak bir şeyle, denize bakarken anlarsın. Bunu bana ilk simitçi öğretti.', 'Write it in your book: always eat a simit in the morning. You understand Istanbul best at a pier, something warm in your hand, looking at the sea. The first simit seller taught me that.']],
  ),
  'Sarnıç Rehberi Mualla': talk(
    ['Sesini alçalt {rol}, sarnıç her fısıltıyı geri verir. Bu serinlik bin beş yüz yıldır burada; ben yalnızca kapısını tutuyorum.', 'Lower your voice, {rol}, the cistern gives every whisper back. This coolness has been here for fifteen hundred years; I only mind the door.'],
    [
      [['Bu kadar sütun neden lazım olmuş?', 'Why were so many columns needed?'], ['Üstte koca bir şehir var evladım, tavanı onlar taşıyor. Çoğu başka yapılardan getirilmiş; bak, başlıkları türlü türlüdür.', 'There is a whole city above us, child, and they hold up the roof. Many were brought from older buildings; look, the capitals come in different styles.']],
      [['Medusa başları neden ters duruyor?', 'Why are the Medusa heads upside down?'], ['Kimi der bakışı taşa dönmesin diye, kimi der usta sütunu boyuna denk getirmek için çevirdi. Ben ikincisine inanırım; ustalar pratiktir.', 'Some say so her gaze would not turn anyone to stone, some say the builder just turned the block to fit. I believe the second; builders are practical.']],
      [['Bu suyu kim, nereden getirmiş?', 'Who brought this water, and from where?'], ['Kuzeydeki ormanlardan su kemerleriyle gelirmiş, saray bile buradan içermiş. Eskiden suda sazanlar yüzerdi; biri her sabah beni karşılardı.', 'It came from the northern forests along the aqueducts, and even the palace drank from it. Carp used to swim in the water; one would greet me every morning.']],
    ],
    [['Sarnıcın Defteri', 'The Cistern’s Page'], ['Defterine yaz: şehrin en güzel yeri bazen ayağının altındadır. Yukarıda herkes koşturur, aşağıda su sabırla bekler. Acele ettiğinde bu serinliği hatırla.', 'Write it in your book: the city’s most beautiful place is sometimes under your feet. Above, everyone rushes; below, the water waits patiently. When you hurry, remember this coolness.']],
  ),
  'İskele Görevlisi Selin': talk(
    ['Hoş geldin! Halat bende, vapur sende. Her gün binlerce kişi bu iskeleden geçer; çoğu telaşlı, sen biraz yavaşsın.', 'Welcome! The rope is mine, the ferry is yours. Thousands pass this pier every day, most of them in a hurry; you seem a little slower.'],
    [
      [['Halatı nasıl atıyorsun, hiç kaçırdığın oldu mu?', 'How do you throw the rope, ever miss?'], ['İlk yıl iki kez denize attım halatı, vapur kaptanı hâlâ anlatır! Şimdi gözüm kapalı bağlarım, ama sen kaptana söyleme.', 'My first year I threw it into the sea twice, and the captain still tells it! Now I could tie up with my eyes closed, but don’t tell the captain.']],
      [['İskele mi vapuru yoksa vapur mu iskeleyi bekler?', 'Does the pier wait for the ferry, or the ferry for the pier?'], ['Gel de çöz bu muammayı! Bence ikisi de yolcuyu bekler. Yolcu yoksa ikisi de sadece demir ve ahşap.', 'Solve that riddle for me! I think both wait for the passenger. Without one, they are only iron and wood.']],
      [['Bu kadar kalabalığa nasıl sabrediyorsun?', 'How do you stay patient with such crowds?'], ['Herkesin bir yere yetişmesi gerekiyor, bunu unutmam. Birinin yüzü gülünce iskeleyi iki kat seviyorum.', 'Everyone has somewhere to be, I never forget that. When someone’s face lights up, I love the pier twice as much.']],
    ],
    [['İskelenin Defteri', 'The Pier’s Page'], ['Yolcuların çoğu yanından geçtiği şehri görmez. Sen bak: karşı kıyı her gün başka renk. Bu şehir bir kere görülmez, her sabah yeniden görülür.', 'Most passengers never see the city they pass. You look: the far shore is a different colour every day. This city is not seen once, it is seen anew each morning.']],
  ),
  'Cazgır Şaban Dayı': talk(
    ['Hoş geldin evlat! Cazgır bu meydanda pehlivanı yarıştırır, ama senin gibi yolcuyu da sevinçle karşılar.', 'Welcome, child! In this field the announcer, the cazgır, pairs the wrestlers, and also greets a traveller like you with joy.'],
    [
      [['Cazgır ne yapar, tam olarak?', 'What exactly does a cazgır do?'], ['Pehlivanı çağırır, güreşi anlatır, seyirciyi coşturur. Sesim kısılmasın diye her sabah bal yerim, söz!', 'He calls the wrestler, narrates the bout, stirs the crowd. I eat honey every morning so my voice never cracks, I swear!']],
      [['Sen hiç güreştin mi, dayı?', 'Did you ever wrestle yourself, uncle?'], ['Gençliğimde bir kere yağa girdim, iki dakika sonra çıkıp kendime cazgırlık yolunu seçtim. Söz kaydırmak, yağda kaymaktan rahatmış.', 'Once in my youth I entered the oil, and two minutes later chose the cazgır’s road. Slick words are easier than slick arms.']],
      [['Pehlivanlara en çok neyi öğütlersin?', 'What advice do you give wrestlers most?'], ['Alttayken yılma, üstteyken kibirlenme. Meydan herkesi bir kere alta alır, evlat. Asıl pehlivan kalkıp yeniden tutandır.', 'Do not despair underneath, do not boast on top. The field puts everyone underneath once. The real wrestler is the one who gets up and grips again.']],
    ],
    [['Meydanın Duası', 'The Field’s Prayer'], ['Bir gün başın dara düşünce hatırla: “Alta geldim diye yerinme.” Defterine yaz, Edirne’nin bütün güreşçileri bunu bilir. Asıl yenilmek, tutmayı bırakmaktır.', 'When you are in trouble, remember: “Do not grieve for being down.” Write it in your book; every wrestler of Edirne knows it. Real defeat is only letting go of the grip.']],
  ),
  'Sabuncu Müzeyyen Hanım': talk(
    ['Gel evladım, bir koklasana! Bu koku kolay tutmadı, günlerce bekledi.', 'Come, child, give it a sniff! This scent did not come easily, it waited for days.'],
    [
      [['Meyve sabunu neden bu kadar güzel kokar?', 'Why does fruit soap smell so lovely?'], ['Sabun hamuruna koku katar, elimizle meyve biçimi verir, kuruturuz. Acele edersen sabun çatlar, nazlıdır o. Ben günlerce beklerim.', 'We add scent to the soap dough, shape it into fruit by hand, then let it dry. Hurry and the soap cracks; it is a delicate thing. I wait for days.']],
      [['Sepetten üç sabun yuvarlandı demişsin, peşinden koşmadın mı?', 'Three soaps rolled out of your basket, did you not run after them?'], ['Dizim ağrıyor ya, bırak yuvarlansınlar dedim. Sen kokusunu izle, bulursun; sabun insanı kendi çağırır.', 'My knee aches, so I said let them roll. Follow the scent and you will find them; soap calls people by itself.']],
      [['Eski çeyiz sandıklarını anlatır mısınız?', 'Would you tell me about the old dowry chests?'], ['Gelin sandığına üç sabun koyardık: biri kendine, biri kaynanaya, biri komşuya. Son sabun hep tatlı komşuluk içindi.', 'A bride’s chest held three soaps: one for herself, one for her mother-in-law, one for the neighbour. The last soap was always for good neighbourliness.']],
    ],
    [['Sabunun Defteri', 'The Soap Maker’s Page'], ['Kokuyu kalıcı kılan şey sabırdır. Birine bir şey bırakacaksan yüksek sesle değil, hoş kokuyla bırak. Çantan sabunumla kokarsa Edirne’yi hatırlarsın.', 'Patience is what makes scent last. If you leave something with someone, leave it not loudly but sweetly. If your bag smells of my soap, you will remember Edirne.']],
  ),
  'Pişmaniyeci Gülsüm Teyze': talk(
    ['Hoş geldin kuzum, ellerini yıka da gel! Pişmaniye soğuk elle olmaz, sıcak kalple olur.', 'Welcome, dear, wash your hands first! Pişmaniye is not made with cold hands, but with a warm heart.'],
    [
      [['Teller nasıl bu kadar ince çıkıyor?', 'How do the strands get so fine?'], ['Şekeri kaynatır, unu yağda kavurur, sonra ikisini birleştirip çeke çeke, çeke çeke… Yüz kat katlarız, her kat bir sabır.', 'We boil the sugar, roast the flour in butter, then join them and pull and pull and pull. A hundred folds, each one a measure of patience.']],
      [['Hiç karıştırmadan yedin mi pişmaniyeyi?', 'Ever eaten pişmaniye without making a mess?'], ['Mümkün değil kuzum! Nefes alırsan uçar, üflersen dağılır. Bütün Kocaeli beyaz bıyıkla gezer, bilirsin.', 'Impossible, dear! Breathe and it flies, blow and it scatters. All of Kocaeli walks about with a white moustache, you know.']],
      [['Bu zanaatı kimden öğrendiniz?', 'Who taught you this craft?'], ['Annemden, o da annesinden. Mutfakta ses yapmadan, gözümle izleyerek. Öğretmek de bir sevgi göstermektir kuzum.', 'From my mother, who learned it from hers. Silently in the kitchen, just watching. To teach is a way to show your love, dear.']],
    ],
    [['Teyzenin Defteri', 'The Auntie’s Page'], ['Yolculuk uzun olunca cebinde tatlı bir şey olsun, yorgunluk tatlıyla geçer. Kocaeli’ne gelip de eli boş dönen olmaz, defterine bunu da yaz.', 'On a long road keep something sweet in your pocket, since sweetness cures tiredness. No one leaves Kocaeli empty-handed; write that in your book too.']],
  ),
  'Kâğıt Ustası Kemal': talk(
    ['Dur, sayfayı çevirmeden önce dokun biraz. Kâğıdın da yüzü, sırtı, sesi var.', 'Wait, before you turn the page, touch it a little. Paper has a face, a back, a voice.'],
    [
      [['Kâğıt nasıl yapılır, ham maddesi nedir?', 'How is paper made, what is its raw material?'], ['Odun, saman, eski kâğıt; hepsi suda lapa olur, ince bir ağdan süzülür, pres altında kurur. Kâğıdın sırrı süzmektir.', 'Wood, straw, old paper; all become pulp in water, strained through a fine screen, then pressed dry. The secret of paper is straining.']],
      [['Bir ömür kâğıtla uğraşmak sıkmadı mı?', 'Did a lifetime with paper never bore you?'], ['Sıkılsam kendimi yırtardım! Her sayfa bambaşka bir şey olur: kimi mektup, kimi dilekçe, kimi çocuk resmi.', 'If I got bored I would have torn myself up! Every sheet becomes something else: a letter, a petition, a child’s drawing.']],
      [['Fabrikanın bacalarını görünce ne hissediyorsunuz?', 'What do you feel when you see the factory chimneys?'], ['Gururlanırım ama biraz da hüzünlenirim. Bacalar artık duman çıkarmıyor, ama şehre hâlâ iş gününü hatırlatıyor.', 'Pride, and a bit of sorrow. The chimneys no longer smoke, but they still remind the city of its working day.']],
    ],
    [['Ustanın Defteri', 'The Master’s Page'], ['Defterini taşıyorsun ya, sayfalarını nemden korumayı ihmal etme. Kâğıt unutmaz: yazdığın bir gün gelir seni bulur, iyi şeyler yaz.', 'You carry a notebook, so never forget to guard its pages from damp. Paper does not forget: what is written in it comes back to find you one day, so write something good.']],
  ),
  'Hayalî Sabri Usta': talk(
    ['Perde arkasına hoş geldin! Karagöz’ün de Hacivat’ın da dili benim ağzımda; sen kime selam vereceksin?', 'Welcome backstage! Karagöz’s tongue and Hacivat’s both live in my mouth; whom do you greet?'],
    [
      [['Suretler neden deve derisinden yapılır?', 'Why are the figures made of camel hide?'], ['Deri ışığı sever evladım; ince yontulur, renk emer, ışığı geçirir ama gölgesini bırakır. Üstelik sağlamdır; yıllarca oynatırsın, yırtılmaz.', 'Hide loves light, child; it is scraped thin, takes colour, lets light through but keeps its shadow. It is tough too; you can play it for years and it won’t tear.']],
      [['Karagöz mü Hacivat mı daha çok güldürür?', 'Who is funnier, Karagöz or Hacivat?'], ['İkisi de ayrı bela! Karagöz yanlış anlar, Hacivat yanlış anlatır; ortada kalan seyircidir, o da kahkahayı basar.', 'They are separate troubles! Karagöz mishears, Hacivat misspeaks; the audience in the middle just bursts out laughing.']],
      [['Gölge oyununun Bursa’yla bağını anlatır mısınız?', 'Could you tell me how shadow play ties to Bursa?'], ['Anlatılana göre iki usta Bursa’da çalışırken çok güldürdükleri için işleri aksamış. Gülen işçi çalışamaz, derler. Gülmek şehre yakışır.', 'The tale says two masters who worked here made the others laugh so much that the building fell behind. They say a laughing worker cannot work. Laughter suits this city.']],
    ],
    [['Perdenin Defteri', 'The Screen’s Page'], ['Suret ışığa yaklaşınca gölgesi büyür, uzaklaşınca küçülür. Dert de böyledir: burnunun dibinde tutarsan dev olur, biraz uzaktan bakınca ufalır. Defterine bunu not et; gülmeyi de unutma.', 'Move the puppet close to the lamp and its shadow grows; move it away and it shrinks. Worries are the same: held right under your nose they are giants, seen from a step back they are small. Note it down, and do not forget to laugh.']],
  ),
  'Kozacı Feride Teyze': talk(
    ['Koza Han’a hoş geldin yavrum! Burada ipek de konuşur, sen sessiz dinle.', 'Welcome to Koza Han, dear! Even silk speaks here; you listen quietly.'],
    [
      [['Kozadan ipek nasıl çıkıyor?', 'How does silk come out of a cocoon?'], ['Kozayı sıcak suya atarız, iplik çözülür; birkaç kozadan bir tek tel döner. Bin metreyi geçen bir tel, düşünsene!', 'We drop the cocoon in hot water, the thread loosens; several cocoons feed a single strand. A strand beyond a thousand metres, imagine!']],
      [['Kestane şekerini sen mi yedin, yoksa yolda mı kayboldu?', 'Did you eat the candied chestnuts, or did they get lost on the road?'], ['Yolda kayboldu, yemin ederim! Ben tatlıyı yemem, yolcuya dağıtırım. Bulursan bir tanesini bana getir, söz ver.', 'Lost on the road, I swear! I don’t eat sweets, I hand them out to travellers. If you find one, bring it to me, promise.']],
      [['Han’ın geçmişini sorsam ne söylersiniz?', 'What would you say of the han’s past?'], ['Ağır yüklü develer avlunun ortasında dururdu, tüccarlar çayını burada içerdi. Duvarlar beş yüz yıldır aynı yükü taşıyor, şikâyet etmiyor.', 'Heavy-laden camels stood in the middle of the courtyard, merchants drank their tea here. The walls have carried the same load for five hundred years without complaint.']],
    ],
    [['İpekçinin Defteri', 'The Silk Seller’s Page'], ['İpek kolay kopmaz ama düğümlenmezse çözülür. Yani sözünü, yolunu, arkadaşını bir düğümle bağla yavrum. Hem sağlam, hem güzel bir düğüm olsun.', 'Silk does not snap easily, but unknotted it comes undone. So bind your word, your road, your friend with a knot, dear. Make it strong and make it beautiful.']],
  ),
  'Lüleci Hüsnü Usta': talk(
    ['Eyvallah, hoş geldin! Lületaşını avucuna al; ağır mı hafif mi söyle bakalım.', 'Welcome! Take the meerschaum in your palm, and tell me: heavy or light?'],
    [
      [['Lületaşı nasıl oluşuyor?', 'How does meerschaum form?'], ['Yerin altında yumuşak, kil gibi çıkar, havayla kurur. Eskişehir’in toprağı bu taşı verir; dünyada pek az yerde çıkar.', 'It comes out soft like clay underground, then dries in the air. The soil of Eskişehir gives this stone; very few places in the world do.']],
      [['Kaybolan üç parçayı bulabilecek miyim?', 'Will I manage to find the three lost pieces?'], ['Evlat, taş kendini kaybettirmez, kaybolmuş olmak ister. Renkli evlerin arasında yuvarlanırken bir kediyle de karşılaşmış olabilir.', 'Child, a stone does not lose itself, it only wants to be lost. Rolling between the colourful houses, it may even have met a cat.']],
      [['Bu işte en zor kısım nedir?', 'What is the hardest part of this work?'], ['Tıraşlarken yavaşlamak. Hiçbir kazıma geri alınmaz; taşın sana ne dediğini dinleyeceksin. Usta olmak, beklemeyi öğrenmektir.', 'Slowing down while carving. Every cut is final; you must hear what the stone tells you. To become a master is to learn to wait.']],
    ],
    [['Lülecinin Defteri', 'The Pipe Maker’s Page'], ['Taş işlendikçe parlar, insan da öyle: kullandıkça, dokundukça, ilgilendikçe. Defterine bunu not et; parlayan şey zamanla daha değerli olur.', 'A stone shines the more it is worked, and so does a person: through use, touch, attention. Note that in your book; what shines grows more precious over time.']],
  ),
  'Gondolcu Erkan': talk(
    ['Hoş geldin! Kürek bende, nehir sende; ilk tur benden, yeter ki acele etme.', 'Welcome! The oar is mine, the river is yours; the first round is on me, as long as you do not hurry.'],
    [
      [['Porsuk’ta gondol sürmek zor mu?', 'Is rowing a gondola on the Porsuk hard?'], ['İlk günlerde olduğum yerde döner dururdum, yolcu da ben de gülerdik. Şimdi nehir benim ellerimi tanıyor, ben de onun huyunu.', 'In the first days I kept turning in circles, and the passengers and I would laugh. Now the river knows my hands and I know its moods.']],
      [['Bugüne kadar suya düşen çıktı mı?', 'Has anyone ever fallen in?'], ['Çok! En güzeli selfie çeken bir amcaydı. Gondol sallandı, amca suya gitti ama telefonu tutan eli havada kaldı.', 'Plenty! My favourite was an uncle taking a selfie. The gondola rocked, he plunged in, and the phone stayed up high in his hand.']],
      [['Şehir nehre ne borçlu sizce?', 'What does the city owe the river, in your view?'], ['Serinlik, yavaşlık ve bir bahane: insanlar nehre bakmak için dururlar. Bir şehir insanı durdurmayı bilirse güzeldir.', 'Coolness, slowness and an excuse: people stop to look at the river. A city that knows how to make people stop is beautiful.']],
    ],
    [['Gondolcunun Defteri', 'The Gondolier’s Page'], ['Suyla uğraşan kimse saatle uğraşmaz. Yolculukta bir saat boyunca hiçbir yere varmamak da bir varıştır. Defterine yaz, nehir gibi akmak da öğreticidir.', 'Whoever works with water does not argue with the clock. An hour on the road spent arriving nowhere is also an arrival. Write it down: flowing like a river teaches too.']],
  ),
  'Çaycı Halil Usta': talk(
    ['Buyur, çay tazedir! Boğaz’ın havası da cabası. Saat Kulesi bile durup dinleniyor.', 'Here, the tea is fresh! The Strait’s air is a bonus. Even the Clock Tower pauses to rest.'],
    [
      [['Çayın Kordon’da başka tadı mı olur?', 'Does tea really taste different on the promenade?'], ['Olur tabii! Rüzgâr çayı soğutur, bardak tutmayı öğretir. Boğaz’a bakarak içilen çay dört derece daha sıcak gelir.', 'Of course! The wind cools the tea and teaches you to hold the glass. Tea sipped facing the Strait feels four degrees warmer.']],
      [['Kaç bardak demledin, saymadın mı?', 'How many glasses have you brewed, ever counted?'], ['Saymadım! Saysam çay gibi tükenirmiş gibi gelir. Kırk yıl çay yapınca sayı değil kişi hatırlanır; yüzünüzü bilirim.', 'I never counted! If I did, it would feel as if it would run out like tea. After forty years you remember faces, not numbers.']],
      [['Boğaz’ı her gün görünce kanıksamıyor musunuz?', 'Does seeing the Strait daily not grow stale?'], ['Hiç evladım. Her gün başka mavi, başka gemi. Alışırsan görmez olursun; ben her sabah Boğaz’a selam vermeden ocağı yakmam.', 'Never, child. Every day a different blue, a different ship. Get used to it and you stop seeing it; I never light the stove before greeting the strait.']],
    ],
    [['Çaycının Defteri', 'The Tea Maker’s Page'], ['Acele eden çay içemez, çünkü çay beklemeyi sever. Defterine yaz: bu şehir için “acele etme” demek, “hoş geldin” demektir. Yolun uzun, bardağın dolu olsun.', 'A hurried person cannot drink tea, since tea loves waiting. Write it down: in this city “do not hurry” means “welcome.” May your road be long and your glass full.']],
  ),
  'Seramikçi Gülsüm': talk(
    ['Hoş geldin evladım, çamurun da selamı var. Elini yıka, tezgâh açık.', 'Welcome, child, even clay sends its greetings. Wash your hands, the bench is open.'],
    [
      [['At başlı testi neden bu kadar meşhur?', 'Why is the horse-headed jug so famous?'], ['Çanakkale seramiği hem toprak hem hikâye taşır: testinin boynundaki at başı yolcuya selam durur. Evinde bir tane varsa Boğaz’ın rüzgârı da gelmiş sayılır.', 'Çanakkale ceramics carry both earth and story: the horse head at the jug’s neck greets the traveller. Have one at home and the breeze of the strait has come along too.']],
      [['Üç testiyi düşürmüşsün, ellerin mi titredi?', 'You dropped three jugs, did your hands tremble?'], ['Titremedi, vapura yetişmeye çalıştım. Telaşla yürürsen testi de sana kızar. Sen yavaş git evladım, onlar bulunur.', 'They did not tremble, I was racing a ferry. Hurry, and the jug itself takes offence. Go slowly, child, they will be found.']],
      [['Çamurla bu kadar uğraşmak yorucu değil mi?', 'Does working with clay for so long not tire you?'], ['Yorar, ama çamurdan bir kap çıkınca bütün yorgunluk seyre döner. Elim değil, gözüm gururlanır.', 'It tires, but when a vessel emerges all tiredness turns to watching. It is not my hand that is proud, but my eye.']],
    ],
    [['Seramikçinin Defteri', 'The Potter’s Page'], ['Çanak çatlarsa atmam, yapıştırır yine kullanırım; çatlak çanak sofranın en çok anlatılanı olur. İnsan da öyle evladım. Düşersen kendine kızma, onar ve devam et.', 'If a bowl cracks I do not throw it away, I glue it and use it again; the cracked bowl becomes the most talked-about on the table. People are the same, child. If you fall, do not scold yourself, mend and go on.']],
  ),
  'Boyozcu Rıfat Usta': talk(
    ['Selam yolcu! Boyoz sıcakken yenir; soğudu mu yüzü asılır.', 'Hello, traveller! Boyoz is eaten hot; once cold, it sulks.'],
    [
      [['Boyoz İzmir’e nereden gelmiş?', 'Where did boyoz come from to İzmir?'], ['Yüzyıllardır bu kentte yapılan, Sefarad mutfağından gelen bir hamur işi bu. İzmir her kapıyı komşuya açar.', 'It is a pastry made here for centuries, from Sephardic cooking. İzmir opens every door to the neighbour.']],
      [['Boyoz mu simit mi, sahiden hangisi?', 'Boyoz or simit, honestly?'], ['Sorma, sorma! Sabah boyoz yenir, öğlen gevrek, akşam kumru. Hepsi kendi saatinde en doğru, aklında olsun.', 'Do not ask! Boyoz in the morning, gevrek, our simit, at noon, kumru at night. Each is right in its own hour, remember that.']],
      [['Bu zanaatı kime devredeceksiniz?', 'To whom will you pass this craft?'], ['Çırağım var. Elleri hamuru tanıyor, gözleri sabırlı. Şimdilik yalnız “kırk kat” demeyi öğrendi, bir gün kırk kat açmayı da öğrenecek.', 'I have an apprentice with the hands that know the dough and patient eyes. So far he has only learned to say “forty layers”; one day he will learn to roll them too.']],
    ],
    [['Boyozcunun Defteri', 'The Boyoz Maker’s Page'], ['Bir lokma daha isteyene hiç “yeter” demedim. Defterine yaz: sabah güneşiyle boyoz yiyen yolcunun yolu açık olur.', 'I have never said “enough” to anyone who wanted one more bite. Write it down: the traveller who eats boyoz in the morning sun has an open road.']],
  ),
  'Asansör Görevlisi Nesrin': talk(
    ['Buyur, hoş geldin! İki mahallenin arası iki dakika. Tırmanmak istersen merdiven de var.', 'Welcome! Two minutes between two neighbourhoods. Stairs too, if you wish to climb.'],
    [
      [['Asansörün hikâyesini anlatır mısın?', 'Could you tell me the elevator’s story?'], ['Yüz yılı aşkın zamandır aşağı mahalleyi yukarıya bağlıyor. Evvelden yüksek merdivenlerde yorulanlar için yapılmış; her yolcu cebinde bir hikâye taşır.', 'For over a century it has joined the lower neighbourhood to the upper. It was built for those who tired on the tall stairs; every passenger carries a story in the pocket.']],
      [['Burada çalışırken hiç yukarıdan aşağı baktığın oldu mu?', 'Ever looked down from the top while working here?'], ['Her gün ama hâlâ heyecanlanırım! Bir keresinde bir kadın “Bu şehir yukarıdan daha güzel” dedi, ben “aşağıdan da” dedim; ikimiz de haklıydık.', 'Every day, and I still get excited! Once a woman said “This city is prettier from above,” I said “and from below,” and we were both right.']],
      [['Burada çalışmanın en güzel yanı ne?', 'What is the best part of working here?'], ['İnsanların gözlerinin parlamasını görmek. Herkes yukarı çıkarken derin bir nefes alır, ben de onunla alırım.', 'Seeing people’s eyes light up. Everyone takes a deep breath on the way up, and I take it with them.']],
    ],
    [['Asansörün Defteri', 'The Elevator’s Page'], ['Yükselmenin en güzel yolu basamak saymamaktır. Defterine yaz: bazen biri sana yol açar, sana bir teşekkür düşer. Bu şehirde komşuluk böyle yürür.', 'The nicest way to rise is not counting steps. Write it down: sometimes someone opens the way for you, and you only need to say “thank you.” That is how neighbourliness runs here.']],
  ),
  'Kumrucu Erdem': talk(
    ['Hoş geldin! Kumruyu iki elinle tut, yoksa yarısı üstüne dökülür.', 'Welcome! Hold your kumru with both hands, or half of it ends up on your shirt.'],
    [
      [['Kumru nedir, neyle yapılır?', 'What is a kumru, what is it made with?'], ['Dışı kıtır, içi yumuşak bir ekmek, sucuk, kaşar, domates, bir de sır gibi saklanan tarifim. Sormayı bırak, otur ye.', 'A bun crisp outside and soft inside, sucuk, kaşar cheese, tomato, and a recipe I keep like a secret. Enough questions, sit down and eat.']],
      [['Şehirde her şey ekmek arası mı?', 'Is everything in this city between bread?'], ['Çoğu! Ama en güzeli, ekmeğin arasına sığmayan şeydir: sohbet, deniz, rüzgâr. Onları da kumruya katarım, bedava.', 'Most of it! But the best things are what do not fit between bread: chat, sea, breeze. I add those too, free of charge.']],
      [['Bu tezgâh ailenizden mi kaldı?', 'Did this stall come down from your family?'], ['Babam açtı, şimdi ben çeviriyorum. Her sabah onun çalıştığı saatte açarım. Ekmek kabarırken sanki o da yanımda durur.', 'My father opened it, I run it now. I open every morning at the hour he worked. When the bread rises it feels as if he is standing next to me.']],
    ],
    [['Kumrucunun Defteri', 'The Kumru Seller’s Page'], ['Yemek kadar sohbet de bir ikramdır. Yolda bir tezgâh görürsen bir dakika dur, adını sor. İzmir’de ekmeği paylaşan, yolu paylaşmış olur.', 'Talk is a treat as much as food. If you see a stall on the road, stop for a minute and ask a name. In İzmir sharing bread means sharing the road.']],
  ),
  'Portakalcı Dursun Amca': talk(
    ['Gel gel, kokusunu al! Antalya’da portakal önce koklanır, sonra yenir.', 'Come, smell it! In Antalya you smell an orange first and eat it after.'],
    [
      [['Portakal hangi mevsim en tatlıdır?', 'Which season is the orange sweetest?'], ['Kışın, ağaçta üşüyüp güneşi özlediği zaman. Bahar gelince çiçeği, kış gelince meyvesi; bahçemde hem koku hem tat.', 'In winter, when it has shivered on the tree and missed the sun. Blossom in spring, fruit in winter; my grove has both scent and taste.']],
      [['Üç portakal yuvarlanmış, sen niye koşmadın?', 'Three oranges rolled away, why did you not chase them?'], ['Yokuş aşağı portakala yetişilir mi! Sen bul, senin olsun; bulamadığın yerde de belki bir ağaç biter.', 'Who can catch an orange going downhill! Find them and they are yours; where you don’t, perhaps a tree will sprout.']],
      [['Bu bahçeye nasıl bu kadar iyi bakıyorsunuz?', 'How do you keep this grove so well?'], ['Her ağaca adını verdim. İsmi olan şeye insan iyi bakar evladım. Birinin yaprağı sararsa gece uykum kaçar.', 'I named every tree. People care for what has a name, child. If a leaf turns yellow on one of them, I lose sleep.']],
    ],
    [['Portakalcının Defteri', 'The Orange Grower’s Page'], ['Bir dalda ne kadar çok meyve olursa dal o kadar eğilir, ama kırılmaz; çünkü kökü sağlamdır. İnsan da kök salmışsa yükünden korkmaz. Defterine bunu yaz.', 'The more fruit on a branch, the lower it bends, but it does not break, since its roots are firm. A rooted person fears no load. Write that in your book.']],
  ),
  'Kaleiçi Rehberi Sevim Hanım': talk(
    ['Hoş geldiniz, buyurun Kaleiçi’ne! Burada her taş bir hikâye, her kemer bir bekçi.', 'Welcome to Kaleiçi! Here every stone is a story, every arch a keeper.'],
    [
      [['Hadrian Kapısı neden bu kadar sevilir?', 'Why is Hadrian’s Gate so beloved?'], ['Üç kemerin altından geçen, şehre törenle girmiş gibi olur. İmparator Hadrianus gelecek diye yapmışlar; bana sorarsan şehir böyle bir kapıyı zaten hak ediyormuş.', 'Walk under its three arches and entering the city feels like a ceremony. They built it for the visit of Emperor Hadrian; if you ask me, the city deserved such a gate anyway.']],
      [['Rehberlik yaparken kaybolduğunuz oldu mu?', 'Did you ever get lost while guiding?'], ['Bir kere, ilk yıl! Gruba “beni izleyin” dedim, dar sokakta bir kediyi izlemişim. Grup bana güldü, kedi bana güldü.', 'Once, in my first year! I told the group “follow me,” and had followed a cat down a narrow alley. The group laughed at me, the cat laughed at me.']],
      [['Bu şehri ilk gören yolcuya ne söylersiniz?', 'What do you tell a traveller who first sees this city?'], ['“Yavaş yürüyün, gölgede durun, bir sokağı iki kere dolaşın.” Kaleiçi’nin ikinci turu hep farklı.', '“Walk slowly, stand in the shade, wander one street twice.” The second round of Kaleiçi is always different.']],
    ],
    [['Rehberin Defteri', 'The Guide’s Page'], ['Defterin taş kadar sabırlı olsun. Bir yer, ona bir kez bakınca anlaşılmaz; ikinci bakışta gizlediği köşeyi gösterir. Kemerlerden birine uzun bak, sana bir şey söyleyecek.', 'May your book be as patient as stone. A place is not understood at one glance; at the second it shows the corner it hid. Look long at one of the arches, it will tell you something.']],
  ),
}
