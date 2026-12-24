import { talk, type Talk } from './types'

/** Bangkok: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_BANGKOK: Record<string, Talk> = {
  'Mangolu Pirinççi Somsak Usta': talk(
    ['Sawasdee! Ben Somsak. Damnoen Saduak’ta iskelenin başında mangolu pirinç yaparım; yapışkan pirinci bambu sepette buharda pişirir, üstüne Hindistan cevizi sütü dökerim.', 'Sawasdee! I’m Somsak. I make mango sticky rice at the head of the pier in Damnoen Saduak; I steam the sticky rice in a bamboo basket and pour coconut milk over it.'],
    [
      [['Yapışkan pirinç neden bu kadar yapışkan?', 'Why is sticky rice so sticky?'], ['Bu pirinç başka bir çeşittir; nişastası suyla buluşunca tutkal gibi olur. Bir gece suda bekletirim, sonra haşlamam, buharda pişiririm; tane tane kalır ama birbirini bırakmaz.', 'It’s a different kind of rice; when its starch meets water it turns almost to glue. I soak it overnight, then I don’t boil it, I steam it; each grain stays whole but won’t let go of the others.']],
      [['Mangoyu tezgâhtan önce kim tadıyor?', 'Who tastes the mango before it reaches the stall?'], ['İskelenin damındaki sincap! Bir keresinde sepetimden en sarısını kaptı; o günden beri en iyi mangoyu o seçiyor diye ona müdür diyorum.', 'The squirrel on the pier roof! Once it snatched the yellowest one from my basket; ever since, I call it the manager, because it picks the best mango.']],
      [['Bu tatlıyı size kim öğretti?', 'Who taught you this sweet?'], ['Annem, kanalın öbür yakasında. Elimi tutup sütü pirince yavaşça yedirmeyi gösterdi; acele dökersen üstte kalır, derdi. Hâlâ onun kaşığını kullanırım.', 'My mother, on the other side of the canal. She held my hand and showed me how to let the milk soak slowly into the rice; pour it too fast and it stays on top, she’d say. I still use her spoon.']],
    ],
    [['Somsak Usta’nın sözü', 'Master Somsak’s saying'], ['Mango olgunlaşınca kendi kokusuyla çağırır; sen burnunun götürdüğü yere git.', 'A ripe mango calls you with its own scent; just go where your nose takes you.']],
  ),
  'Sampancı Malee Teyze': talk(
    ['Ben Malee. Otuz yıldır kanalda kürek çekerim; sampanımda muz, Hindistan cevizi, bazen de sıcak çorba satarım.', 'I’m Malee. I’ve been rowing on the canal for thirty years; from my sampan I sell bananas, coconuts and sometimes hot soup.'],
    [
      [['Tekneden alışveriş yapmak zor olmuyor mu?', 'Isn’t shopping from a boat hard?'], ['Hiç değil, uzun saplı bir sepet uzatırım, para içine düşer, meyve dışarı çıkar. Asıl zorluk, kanalda yüz tekne birden dönmeye kalkınca başlar.', 'Not at all, I hold out a basket on a long handle; the money drops in and the fruit comes out. The real trouble starts when a hundred boats try to turn on the canal at once.']],
      [['Hiç suya düştünüz mü?', 'Have you ever fallen in the water?'], ['Bir kez, gençken. Ama şapkamı bırakmadım; sudan çıktığımda müşteri hâlâ bekliyordu, ıslak muz da sattım!', 'Once, when I was young. But I never let go of my hat; when I climbed out the customer was still waiting, so I sold the wet bananas too!']],
      [['Kanallar şehir için neden bu kadar önemli?', 'Why do the canals matter so much to the city?'], ['Bir zamanlar Bangkok’un sokakları kanallardı; okula da, pazara da, düğüne de tekneyle gidilirdi. Yolları sonra döşediler ama su hâlâ bu şehrin damarıdır.', 'Once Bangkok’s streets were its canals; people went to school, to market and to weddings by boat. The roads came later, but water still runs in this city’s veins.']],
    ],
    [['Malee Teyze’nin öğüdü', 'Aunt Malee’s advice'], ['Su seni taşır ama acele edersen sallar; küreği yavaş çek, yolu sen değil akıntı bilir.', 'The water carries you, but rush it and it rocks you; pull the oar slowly, for the current knows the way better than you.']],
  ),
}
