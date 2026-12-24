import { talk, type Talk } from './types'

/** San Francisco: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_SANFRANCISCO: Record<string, Talk> = {
  'Fırıncı Dominic Usta': talk(
    ['Hey, merhaba! Ben Dominic. Fisherman’s Wharf’ta otuz yıldır ekşi mayalı ekmek pişiririm; fırının camından somunları yoğururken beni seyrederler.', 'Hey, hello! I’m Dominic. I’ve baked sourdough at Fisherman’s Wharf for thirty years; people watch me shape the loaves through the bakery window.'],
    [
      [['Mayanız kaç yaşında?', 'How old is your starter?'], ['Bu maya bu fırına benden önce geldi; ilk ustamız onu kendi ustasından almış. Her sabah biraz un, biraz su veririm; yaşını tam bilen yok ama benden yaşlı olduğu kesin.', 'This starter came to the bakery before I did; our first master got it from his own master. Every morning I give it a little flour and a little water; nobody knows its exact age, but it is certainly older than me.']],
      [['Deniz aslanları da ekmek yer mi?', 'Do the sea lions eat bread too?'], ['Onlar balıkçı! Ama her sabah iskeleden bana öyle bir bağırırlar ki, kahvaltımı onlarla paylaşacağım sanırsın.', 'They prefer fish! But every morning they bark at me from the pier so loudly you’d think I was going to share my breakfast with them.']],
      [['Ekmeğin şehirdeki yeri nedir?', 'What place does this bread have in the city?'], ['Altına Hücum’da madenciler yanlarında bir avuç maya taşırdı; ekmek pişirebilen aç kalmazdı. Bu somun o günlerden beri körfezin sofrasında.', 'In the Gold Rush, miners carried a handful of starter with them; whoever could bake bread never went hungry. This loaf has been on the tables of the bay ever since.']],
    ],
    [['Dominic’in sözü', 'Dominic’s saying'], ['İyi maya bekletilir; iyi ekmek de, iyi dost da.', 'A good starter is left to rest; so is good bread, and so is a good friend.']],
  ),
  'Gripman Earl': talk(
    ['Ben Earl. Powell–Hyde hattında yirmi beş yıldır gripmanım; kolu çekince araç kabloya kenetlenir, yokuşu tırmanırız.', 'I’m Earl. I’ve been a gripman on the Powell–Hyde line for twenty-five years; I pull the lever, the car clamps onto the cable, and up the hill we go.'],
    [
      [['Hat sonunda araçları nasıl çeviriyorsunuz?', 'How do you turn the cars at the end of the line?'], ['Döner tablayla! Aracı tablanın üstüne iteriz, birkaç kişi omuz verip elle çeviririz. Turistler de el atmaya bayılır.', 'On a turntable! We push the car onto it and a few of us put our shoulders to it and turn it by hand. Tourists love to lend a hand.']],
      [['Zilinizi çalarken bir ritim tutuyor musunuz?', 'Do you keep a rhythm when you ring your bell?'], ['Tabii! Her yıl gripmanlar arasında zil çalma yarışması olur; benim çın çınım caz sayılır, ama jüri henüz anlamadı.', 'Of course! Every year there’s a bell-ringing contest among the gripmen; my clanging counts as jazz, but the judges haven’t caught on yet.']],
      [['Bu işin en zor yanı ne?', 'What is the hardest part of the job?'], ['Yokuş aşağı inerken. Aracı yavaş tutan kablodur, kıskacı gevşek bırakırsan kayar; bu yüzden gripman gözünü yoldan, kulağını kablonun sesinden ayırmaz.', 'Going downhill. It is the cable that holds the car back, and if your grip is loose, it slides; that’s why a gripman never takes his eyes off the road or his ears off the hum of the cable.']],
    ],
    [['Earl Amca’nın öğüdü', 'Uncle Earl’s advice'], ['Yokuş ne kadar dik olursa olsun, sıkı tutunan tepeye varır.', 'However steep the hill, whoever holds on tight reaches the top.']],
  ),
}
