import { talk, type Talk } from './types'

/** Valletta: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_VALLETTA: Record<string, Talk> = {
  'Pastizzici Karmnu': talk(
    ['Merħba {rol}! Ben Karmnu. Sabah dörtte fırını yakarım, öğle topu atılınca da tezgâhı toplarım. Saatim yok; topum var.', 'Merħba, {rol}! I’m Karmnu. I light the oven at four in the morning and pack up when the noon gun fires. I don’t own a watch; I have a cannon.'],
    [
      [['Pastizzi’nin içinde ne var?', 'What is inside a pastizz?'], ['Ya ricotta ya da ezilmiş bezelye. İkisini de severim, ama hangisini daha çok sevdiğimi annem de sordu, söylemedim. Hamuru kâğıt gibi açmak gerekir; hışırdamıyorsa olmamıştır.', 'Either ricotta or mashed peas. I like them both, and when my own mother asked which I liked better I didn’t tell her. The pastry has to be as thin as paper. If it doesn’t rustle, it isn’t ready.']],
      [['Topla hiç müşteriye gönderdiniz mi?', 'Have you ever delivered one by cannon?'], ['Bir kere! Karşı kıyıdaki kuzenime attım. Tabak vardı, pastizzi yolda martılara kaldı. Kuzenim hâlâ boş tabağın parasını ödemedi.', 'Once! I fired one to my cousin across the harbour. The plate arrived, and the gulls had the pastry. My cousin still hasn’t paid for the empty plate.']],
      [['Her gün aynı işi yapmak yormuyor mu?', 'Don’t you tire of the same work every day?'], ['Yorar. Sonra biri ilk lokmayı alır, bir an susar. O sessizlik için kırk yıldır erken kalkıyorum.', 'It does. Then someone takes the first bite and goes quiet for a moment. I have been getting up early for that silence for forty years.']],
    ],
    [['Karmnu’nun saati', 'Karmnu’s clock'], ['Sıcakken paylaş; soğuyunca herkes geç kalmış olur.', 'Share it while it is hot; once it cools, everyone is late.']],
  ),
  'Kale Rehberi Ġuża': talk(
    ['Hoş geldin {rol}. Ben Ġuża. Bu kaleyi günde altı kez gezdiririm, her seferinde bir köşesini yeni görüyorum.', 'Welcome, {rol}. I’m Ġuża. I show people round this fort six times a day, and each time I notice a corner I had missed.'],
    [
      [['Kale neden yıldız biçiminde?', 'Why is the fort shaped like a star?'], ['Düz duvarın dibi görünmez, orası saklanmaya yarar. Yıldızın her kolu ötekinin dibini görür. Yani bu kalede köşeler birbirini kollar; mahalle gibi.', 'You cannot see the foot of a straight wall, so somebody can hide there. Each point of a star can see the foot of the next one. In this fort the corners look out for each other, like good neighbours.']],
      [['Turistler en çok ne soruyor?', 'What do visitors ask most?'], ['“Tuvalet nerede?” Ama ikinci soru hep aynı: “O topun içine girilir mi?” Ben girilmez diyorum, sonra dönüp bakıyorum, içinde biri var.', '“Where is the toilet?” But the second question never changes: “Can you get inside that cannon?” I say no, then I turn round and somebody is in it.']],
      [['Bu taşlar size ne anlatıyor?', 'What do these stones tell you?'], ['Burada iki yandan da çok insan öldü. O yüzden sesimi yükseltmem. Akşam kapıyı kapatırken taşlara iyi geceler derim; güneşin sıcağı hâlâ üstlerindedir.', 'Many people died here, on both sides, so I keep my voice low. When I lock up in the evening I say goodnight to the stones. They are still warm from the sun.']],
    ],
    [['Ġuża’nın köşesi', 'Ġuża’s corner'], ['Bir yeri tanımak istiyorsan bir de öbür köşesinden bak.', 'To know a place, look at it once more from the other corner.']],
  ),
}
