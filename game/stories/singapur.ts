import { talk, type Talk } from './types'

/** Singapur: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_SINGAPUR: Record<string, Talk> = {
  'Tostçu Ah Seng Usta': talk(
    ['Selamat pagi! Ben Ah Seng. Chinatown’daki kopitiamım sabahın altısında açılır; ilk tost tezgâha düşmeden kuyruk sokağa taşar.', 'Selamat pagi! I’m Ah Seng. My kopitiam in Chinatown opens at six in the morning; the queue spills onto the street before the first toast hits the counter.'],
    [
      [['Kaya reçelinin içinde ne var?', 'What goes into kaya jam?'], ['Hindistan cevizi sütü, yumurta ve şeker; pandan yaprağıyla pişer, yeşil ve ipek gibi çıkar. Tostun arasına tereyağıyla sürülür, yanına az haşlanmış yumurta gelir.', 'Coconut milk, eggs and sugar, cooked with pandan leaves until it turns green and silky. It goes between toast with a slice of butter, and a soft-boiled egg comes on the side.']],
      [['Neden kopi dersiniz, kahve değil?', 'Why do you say kopi, not coffee?'], ['Kopi, Malaycada kahve demek; çekirdeği tereyağı ve şekerle kavrulur, koyu ve tatlı olur. “Kopi O” şekerli ve sütsüz, “Kopi C” koyulaştırılmış sütlüdür. İlk gün yanlış söylersen herkes güler, ikinci gün öğrenirsin.', 'Kopi is the Malay word for coffee; the beans are roasted with butter and sugar, so it comes out dark and sweet. “Kopi O” is black with sugar, “Kopi C” has evaporated milk. If you order wrong on day one everyone laughs; by day two you have learned.']],
      [['Bu kadar kalabalıkta nasıl şaşırmıyorsunuz?', 'How do you keep track in such a crowd?'], ['Sırayı sayarım: her tost bir dakikalık iş, her müşteri bir hikâye. Kalabalık bana sabrı öğretti, ben de ona sırayı.', 'I count the order: every toast is a minute’s work, every customer a story. The crowd taught me patience, and I taught it to queue.']],
    ],
    [['Ah Seng Usta’nın sözü', 'Master Ah Seng’s saying'], ['Tost da yol da sırayla: acele edersen yanar, beklersen altın olur.', 'Toast and the road both go in order: hurry and it burns, wait and it turns golden.']],
  ),
  'Satayçı Siti Teyze': talk(
    ['Ben Siti. Lau Pa Sat’ın yanında akşam olunca ocağımı yakarım; köz sönmeden masam boşalmaz.', 'I’m Siti. When evening falls I light my grill beside Lau Pa Sat; my tables never empty before the embers do.'],
    [
      [['Satay neden çubuğa dizilir?', 'Why is satay threaded on a stick?'], ['Çünkü elle yenir, tabak istemez. Etler zerdeçal ve limon otuyla dinlenir, közde çevrilirken yağı damlar. Yanına yer fıstığı sosu, soğan ve ketupat denen pirinç lokmaları gelir.', 'Because you eat it by hand, no plate needed. The meat marinates in turmeric and lemongrass and its fat drips as it turns over the embers. It comes with peanut sauce, onion and rice cakes.']],
      [['Pazar neden akşam daha canlı?', 'Why is the market livelier in the evening?'], ['Gün batınca sokak kapanır, masalar yola çıkar. Kimse tek başına oturmaz; masaya bir yabancı gelir, yarın dost olur.', 'When the sun goes down the street closes and the tables come out. Nobody sits alone; a stranger arrives at the table and is a friend by tomorrow.']],
      [['Işık perdesi neden iki kat?', 'Why is the light curtain two layers?'], ['Çünkü bir kapı herkese açılır; iki kapı yalnız sabırlı olana. Biri sönünce öbürü yanar; arada durup beklemesini bilen geçer.', 'Because one door opens for everyone; two doors only for the patient. When one goes out the other lights up; whoever knows how to stop and wait between them gets through.']],
    ],
    [['Siti Teyze’nin öğüdü', 'Auntie Siti’s advice'], ['Közde de yolda da ritim şaşmaz: sırayı bil, çevir, bekle.', 'On the embers and on the road the rhythm never fails: know the order, turn, wait.']],
  ),
}
