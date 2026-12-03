import { talk, type Talk } from './types'

/** Tekirdağ: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_TEKIRDAG: Record<string, Talk> = {
  'Köfteci Vedat Usta': talk(
    ['Hoş geldin {rol}! Kömür tam kıvamında, köfteler ızgarada cızırdıyor. Otur bir tabak ye, yanına piyaz koyayım; Tekirdağ’a gelip köfte yemeyen yolunu şaşırır.', 'Welcome, {rol}! The coals are just right and the köfte is sizzling on the grill. Sit down for a plate, I will add some bean salad; whoever comes to Tekirdağ and skips the köfte loses their way.'],
    [
      [['Tekirdağ köftesinin sırrı ne?', 'What is the secret of Tekirdağ köfte?'], ['Sırrı sade olmasında. İyi et, biraz ekmek içi, tuz, el emeği. Gerisini kömür yapar. Coğrafi işareti boşuna almadık; her ustanın elinde biraz başka olur ama tadı hep Tekirdağ’dır.', 'Its secret is that it is simple. Good meat, a little bread, salt and the work of your hands. The coals do the rest. We did not get the geographical indication for nothing; every master’s hand makes it a little different, but it always tastes of Tekirdağ.']],
      [['Hiç köfte ızgaradan kaçtı mı?', 'Has a köfte ever run off the grill?'], ['Kaçtı ya! Bir sabah en büyüğü közden fırladı, cızır cızır meydana yuvarlandı. Hâlâ orada dolaşıyormuş. Soğuyup buharı kesilince üstüne bas, ama önce biberlerinden kaçın.', 'It did! One morning the biggest one leapt off the coals and rolled sizzling into the square. They say it still wanders there. Stomp it when it cools and its steam stops, but dodge its peppers first.']],
      [['Çarşının en eski ocağı kimin?', 'Who passed this grill down to you?'], ['Dedemden. Çarşının en eski ocağı bu. Dedem derdi ki köfteyi acele çevirirsen dağılır, unutursan yanar; köfte de insan gibi zamanında ilgi ister.', 'From my grandfather. This is the oldest grill in the bazaar. He used to say that if you turn a köfte too soon it falls apart, and if you forget it, it burns; a köfte, like a person, wants attention at the right time.']],
    ],
    [['Köftecinin Defteri', 'The Köfte Maker’s Page'], ['Sade olan unutulmaz. Defterine yaz: Tekirdağ’da bir tabak köfte, bir tutam piyaz ve deniz kenarında bir masa yeter. Gerisi süs.', 'What is simple is never forgotten. Write it down: in Tekirdağ a plate of köfte, a pinch of bean salad and a table by the sea are enough. The rest is decoration.']],
  ),
  'İskeleci Suna Teyze': talk(
    ['Gel yavrum, gel! İskelenin ucunda balıkçılar ağ örüyor, martılar ekmek bekliyor. Şu simidi al, yarısını martılara at, yarısını sen ye.', 'Come, dear, come! At the end of the pier the fishermen mend their nets and the gulls wait for bread. Take this simit, throw half to the gulls and eat the other half yourself.'],
    [
      [['Şu ahşap konak kimin?', 'Whose is that wooden mansion?'], ['Rakoczi’nin, yavrum. Macar bir prensmiş, memleketinden sürülünce buraya sığınmış. Ölene dek bu kıyıda yaşamış; derler ki her akşam denize bakıp ülkesini düşünürmüş. Konağı şimdi müze.', 'Rákóczi’s, dear. He was a Hungarian prince who took refuge here when he was driven out of his homeland. He lived on this shore until he died; they say every evening he looked at the sea and thought of his country. His mansion is a museum now.']],
      [['İskeleden hiç düştün mü?', 'Have you ever fallen off the pier?'], ['Ben mi? Kırk yıldır bu tahtalardayım, bir kere bile! Ama torunum düştü, yüze yüze kıyıya çıktı, bir de balık yakaladı. Suya düşersen telaş etme, yüz.', 'Me? Forty years on these planks and not once! But my grandson fell in, swam to the shore and caught a fish on the way. If you fall in the water, do not panic; swim.']],
      [['İskeleden sonra yol nereye çıkar?', 'What lies further along the road?'], ['Uçmakdere’nin yamaçları, yavrum. Orada sıcak hava yerden yükselir, paraşütçüler kuş gibi süzülür. Sen de o havaya bırak kendini; seni taşır.', 'The slopes of Uçmakdere, dear. There the warm air rises from the ground and the paragliders glide like birds. Let yourself go into that air too; it will carry you.']],
    ],
    [['İskelecinin Defteri', 'The Pier Keeper’s Page'], ['Deniz herkesi kabul eder. Defterine yaz: Tekirdağ’ın iskelesine bir prens de geldi, bir balıkçı da; ikisine de aynı martılar ses verdi.', 'The sea welcomes everyone. Write it down: a prince came to Tekirdağ’s pier and so did a fisherman; the same gulls called out to them both.']],
  ),
}
