import { talk, type Talk } from './types'

/** Kathmandu: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_KATHMANDU: Record<string, Talk> = {
  'Momocu Dorje': talk(
    ['Namaste! Ben Dorje. Thamel’in köşesinde sabahın dördünde kazanı yakarım; ilk buhar çıkmadan sokak komşularla dolar.', 'Namaste! I’m Dorje. I light my steamer on a corner of Thamel at four in the morning; before the first steam rises the street is full of neighbours.'],
    [
      [['Momonun içinde ne var?', 'What is inside a momo?'], ['Sebze ya da kıyma, kişniş, zencefil, biraz sarımsak. Hamur ince açılır, kenarı kıvrım kıvrım kapatılır, bambu kapta buharda pişer. Yanına açar denen acılı domates sosu gelir.', 'Vegetables or minced meat, coriander, ginger, a little garlic. The dough is rolled thin, the edge pleated closed and steamed in a bamboo basket. A spicy tomato pickle comes on the side.']],
      [['Momoyu yola neden düşürdün?', 'Why did you drop the momos along the road?'], ['Düşürmedim, kuşlar kaptı sandım; sonra baktım bacaların tepesinde bekliyorlar. Çıkan alır, çıkamayan koklar.', 'I didn’t drop them, I thought the birds snatched them; then I saw them waiting at the tops of the shafts. Whoever climbs takes them, whoever can’t just smells them.']],
      [['Thamel neden hep kalabalık?', 'Why is Thamel always crowded?'], ['Dağa çıkacak yürüyüşçüler hazırlığı burada yapar: ceket, bot, harita. Dar sokaklarda balkonlar birbirine eğilir, herkes bir an durup yukarı bakar.', 'Trekkers heading for the mountains get ready here: jackets, boots, maps. In the narrow lanes the balconies lean toward each other and everyone stops a moment to look up.']],
    ],
    [['Dorje’nin sözü', 'Dorje’s saying'], ['Momonun kıvrımı da yolun sırası da sayılıdır: birini şaşırırsan hepsi açılır.', 'A momo’s pleats and the order of the road are both counted: lose one and the whole thing comes undone.']],
  ),
  'Çarkçı Sunita Teyze': talk(
    ['Ben Sunita. Boudhanath’ın çarklarını her sabah ben yağlarım; stupanın çevresinde gün onların sesiyle başlar.', 'I’m Sunita. I oil the wheels of Boudhanath every morning; around the stupa the day begins with their sound.'],
    [
      [['Çarklar neden saat yönünde çevrilir?', 'Why are the wheels turned clockwise?'], ['Kora denen bu yürüyüş stupanın çevresini saat yönünde dolaşır. Çarkın içinde dua yazılıdır; çevirmek, okumakla bir sayılır. Çarkta “Om mani padme hum” yazar, altı hece.', 'This walk, called kora, circles the stupa clockwise. A prayer is written inside the wheel; turning it counts as reciting it. The wheel carries “Om mani padme hum”, six syllables.']],
      [['Gözler neden dört yöne bakar?', 'Why do the eyes look in four directions?'], ['Çünkü stupa her yönden yolcuyu görür; kimse bakışsız geçmez. Gözlerin arasındaki nokta bilgeliği anlatır; altındaki kıvrım ise Nepalce “1” rakamıdır, birlik demektir.', 'Because the stupa sees a traveller from every side; nobody passes unwatched. The dot between the eyes stands for wisdom, and the curl below it is the Nepali number one, for unity.']],
      [['Duvarlar neden sırayla açılıyor?', 'Why do the walls open in turn?'], ['Çünkü çark acele etmez. Biri açılırken öbürü kapanır; ikisinin arasında durmayı bilen geçer, koşan çarka takılır.', 'Because the wheel doesn’t hurry. One opens while the next one closes; whoever knows to pause between them gets through, whoever runs gets caught.']],
    ],
    [['Sunita Teyze’nin öğüdü', 'Auntie Sunita’s advice'], ['Çan iki kez çalar, çark döner: önce dinle, sonra çevir.', 'The bell rings twice, the wheel turns: listen first, then turn.']],
  ),
}
