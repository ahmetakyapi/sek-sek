import { talk, type Talk } from './types'

/** Cartagena: first two townsfolk's Story Tour talks (names match levels.ts). */
export const STORY_CARTAGENA: Record<string, Talk> = {
  'Cocadero Efraín': talk(
    ['Buenas! Ben Efraín. Sabahın beşinde kazanı yakar, Hindistan cevizini kaynatırım; Getsemaní uyanmadan tezgâh dolar.', '¡Buenas! I’m Efraín. At five in the morning I light the stove and simmer the coconut; the stall is full before Getsemaní wakes.'],
    [
      [['Cocada neyden yapılır?', 'What is cocada made of?'], ['Rendelenmiş Hindistan cevizi ve şeker, bir de limon kabuğu. Kaynar, kıvamı gelince kaşıkla dökülür ve soğuyunca kesilir. Sıcakta ağızda dağılır.', 'Grated coconut and sugar, plus a little lemon zest. It simmers, is spooned out when thick and cut when cool. In the heat it melts in your mouth.']],
      [['Cocadayı neden bacalara düşürdün?', 'Why did you drop cocadas up the chimneys?'], ['Düşürmedim, martılar kaptı sandım; sonra baktım bacaların tepesinde duruyorlar. Tırmanan tadar, tırmanamayan kokuyla yetinir.', 'I didn’t drop them, I thought the gulls snatched them; then I saw them sitting at the tops of the chimneys. Whoever climbs gets a taste, whoever can’t makes do with the smell.']],
      [['Getsemaní neden bu kadar renkli?', 'Why is Getsemaní so colourful?'], ['Balkonlar birbirine eğilir, herkes duvarını kendi rengine boyar. Yukarı bakan hiç sıkılmaz, bu yüzden halat da yukarıda asılı.', 'The balconies lean toward each other and everyone paints their wall their own colour. Whoever looks up is never bored, which is why the rope hangs up there.']],
    ],
    [['Efraín’in sözü', 'Efraín’s saying'], ['Cocada acele edene yapışır, halat acele edene küser: kıvamını bekle.', 'Cocada sticks to the hasty and the rope sulks at them: wait for the right thickness.']],
  ),
  'Palenquera Yolanda': talk(
    ['Ben Yolanda. Elli yıldır başımda meyve tasıyla surlarda yürürüm; bir kez bile dökmedim.', 'I’m Yolanda. For fifty years I’ve walked the walls with a fruit bowl on my head; I’ve never spilled it once.'],
    [
      [['Tası nasıl dengede tutuyorsun?', 'How do you keep the bowl balanced?'], ['Sır başında değil, yürüyüşünde. Omuzlar gevşek, adım sabit; tas kendiliğinden yerleşir. Halatta da böyledir: sallanışa karşı koyma, onunla git.', 'The secret is in your walk, not your head. Loose shoulders, steady steps; the bowl settles itself. It is the same on a rope: don’t fight the swing, go with it.']],
      [['Palenquera ne demek?', 'What does palenquera mean?'], ['San Basilio de Palenque köyünün kadınları: renkli elbise, tas dolusu meyve. Köyümüzü kölelikten kaçıp özgürlüğünü kazanan Afrikalılar kurdu; kendi dilimiz bile var.', 'The women of the village of San Basilio de Palenque: bright dresses, bowls full of fruit. Ours was founded by Africans who escaped slavery and won their freedom, and we even have our own language.']],
      [['İki halat neden ters sallanıyor?', 'Why do the two ropes swing apart?'], ['Biri giderken öbürü gelir; aralarında durmayı bilen geçer. Adada bekle, anahtarı al, sonra gelen halata asıl.', 'One goes while the other comes; whoever knows to pause between them gets across. Wait on the island, take the key, then grab the rope that comes.']],
    ],
    [['Yolanda Teyze’nin öğüdü', 'Auntie Yolanda’s advice'], ['Bir ayağın hep yerde olsun, öbürü gelen halatı beklesin.', 'Keep one foot on the ground while the other waits for the rope.']],
  ),
}
