import { talk, type Talk } from './types'

/** New York: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_NEWYORK: Record<string, Talk> = {
  'Bagelcı Sol Usta': talk(
    ['Hey! Ben Sol. Fırınım Lower East Side’da, gün doğmadan kazanı kaynatırım; mahalle bagel kokusuyla uyanır.', 'Hey! I’m Sol. My bakery is on the Lower East Side; I boil the kettle before sunrise, and the neighbourhood wakes up to the smell of bagels.'],
    [
      [['Bagel neden önce haşlanır?', 'Why is a bagel boiled first?'], ['Haşlanınca kabuğu sıkılaşır, fırında parlar; içi de yumuşak kalır. Haşlanmayan bagel, ekmek olur.', 'Boiling firms up the crust so it shines in the oven, and the inside stays soft. A bagel that isn’t boiled is just bread.']],
      [['Ortasındaki deliği kim yiyor?', 'Who eats the hole in the middle?'], ['Delik bedava! Onu müşteriye hediye ederim, kimse de şikâyet etmez.', 'The hole is free! I give it to every customer as a gift, and nobody complains.']],
      [['Bu fırın ne zamandan beri burada?', 'How long has this bakery been here?'], ['Dedem açmış; gemiyle gelmiş, cebinde bir tarif, sırtında bir çuval un. Tarif hâlâ aynı.', 'My grandfather opened it; he came by ship with a recipe in his pocket and a sack of flour. The recipe is still the same.']],
    ],
    [['Sol’un sözü', 'Sol’s saying'], ['Bu şehirde herkes acele eder; ama iyi bagel beklemeyi bilene çıkar.', 'In this city everyone is in a hurry; but a good bagel goes to whoever knows how to wait.']],
  ),
  'Rosa Teyze': talk(
    ['Ben Rosa. Altmış yıldır bu apartmanın üçüncü katındayım; yangın merdivenim benim balkonum, saksılarım da orada.', 'I’m Rosa. I’ve lived on the third floor of this building for sixty years; my fire escape is my balcony, and my flowerpots are out there too.'],
    [
      [['Yangın merdiveni neden yukarıda katlı?', 'Why is the fire escape folded up high?'], ['En alttaki kol sokağa sarkmasın diye; gerekince iner. Altına gelen olunca hemen iner, kimse kalmayınca toplanır.', 'So the lowest ladder doesn’t hang down into the street; it comes down when needed. It drops as soon as someone stands under it and folds up when no one is left.']],
      [['Merdivende hiç uyudunuz mu?', 'Have you ever slept on the fire escape?'], ['Gençken, yazın en sıcak gecesinde! Sabah bir güvercin yüzüme bakıyordu.', 'When I was young, on the hottest night of summer! In the morning a pigeon was staring me in the face.']],
      [['Mahallede kimler yaşar?', 'Who lives in the neighbourhood?'], ['Her dilden biri: aşağıda İtalyan fırını, karşıda Çin lokantası, köşede İspanyolca gazete. Çoğumuzun ailesi buraya bir gün gemiyle geldi.', 'Someone of every language: an Italian bakery downstairs, a Chinese restaurant across the street, a Spanish newspaper on the corner. Most of our families came here by ship one day.']],
    ],
    [['Rosa Teyze’nin öğüdü', 'Aunt Rosa’s advice'], ['Yukarı çıkmak isteyen önce merdivenin altına gelir; merdiven, bekleyene iner.', 'Whoever wants to go up first stands under the ladder; the ladder comes down for whoever waits.']],
  ),
}
