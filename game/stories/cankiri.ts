import { talk, type Talk } from './types'

/** Çankırı: ilk iki şehir insanının Hikâye Gezisi konuşması (adlar levels.ts ile aynı). */
export const STORY_CANKIRI: Record<string, Talk> = {
  'Tuzcu Dürdane Usta': talk(
    ['Hoş geldin {rol}! Ben Dürdane, tuz kayasından lamba oyarım. Elini sür bak, parmağın tuzlanır.', 'Welcome, {rol}! I’m Dürdane, and I carve lamps from rock salt. Touch it and see, your finger comes away salty.'],
    [
      [['Tuz lambası nasıl parlıyor?', 'How does a salt lamp glow?'], ['İçini oyar, ampulü koyarım. Tuz ışığı yutar, sıcacık geri verir; akşam odayı gün batımı gibi yapar.', 'I hollow it out and put a bulb inside. The salt swallows the light and gives it back warm and golden; in the evening it turns the room into a sunset.']],
      [['Tuzu bol koyan usta mı olur?', 'Does putting in lots of salt make you a master?'], ['Tuzu bol koyan aşçı olmaz kuzum, ama tuzu bol oyan usta olur! Benim tezgâhta tuz hiç bitmez.', 'Putting in lots of salt doesn’t make you a cook, dear, but carving lots of salt makes you a master! At my stall the salt never runs out.']],
      [['Tuz oymayı nasıl öğrendiniz?', 'How did you learn to carve salt?'], ['Babam ocakta çalışırdı, akşamları eve tuz parçası getirirdi. Ben de kaşıkla oymaya başladım; kırk yıl oldu, elim hâlâ ilk günkü gibi titrer.', 'My father worked in the mine and brought pieces of salt home in the evenings. I started carving them with a spoon; forty years on, my hand still trembles like on the first day.']],
    ],
    [['Ustanın Sözü', 'The Master’s Saying'], ['Dürdane Usta deftere yazdırdı: “Tuz yemeği tatlandırır, sabır da insanı. İkisinden de bir tutam yeter.”', 'Master Dürdane had you write in the notebook: “Salt seasons the food, and patience seasons people. A pinch of either is enough.”']],
  ),
  'Yaren Başı Cumali': talk(
    ['Gel otur {rol}, yaren bu gece toplanıyor! Ben Cumali, bu kışın başağasıyım; yareni ben toplarım. Sazı da ben çalarım.', 'Come and sit, {rol}, the yaren gathers tonight! I’m Cumali, this winter’s başağa; I call the yaren together. I play the saz too.'],
    [
      [['Yaren gecesinde neler yapılır?', 'What happens on a yaren night?'], ['Sırayla birimizin evinde toplanırız. Türkü söylenir, fıkra anlatılır, helva kavrulur; sabaha karşı kimse kalkmak istemez.', 'We gather in each other’s houses in turn. Folk songs are sung, jokes are told, halva is stirred; by dawn nobody wants to leave.']],
      [['Geç kalırsam ne olur?', 'What happens if I’m late?'], ['Ceza yersin! Geçen hafta Haluk geç geldi, bütün geceyi ayakta türkü söyleyerek geçirdi. Sesi de güzel değildi, ceza bize oldu.', 'You pay a penalty! Last week Haluk came late and spent the whole night standing up singing folk songs. His voice wasn’t nice either, so the penalty was really on us.']],
      [['Bu geleneği kim yaşatıyor?', 'Who keeps this tradition alive?'], ['Dedelerimizden kaldı, biz de gençlere öğretiyoruz. Yaren dostluk demek; bir arkadaşın derdi olunca bütün yaren yanında durur.', 'It came down from our grandfathers, and we teach it to the young. Yaren means friendship; when a friend is in trouble, the whole yaren stands by them.']],
    ],
    [['Yarenin Sözü', 'The Yaren’s Saying'], ['Cumali deftere yazdırdı: “Sohbetin tadı tuz gibidir: azı yavan, çoğu acı, kararında dost.”', 'Cumali had you write in the notebook: “Conversation is like salt: too little is bland, too much is bitter, just right is friendship.”']],
  ),
}
