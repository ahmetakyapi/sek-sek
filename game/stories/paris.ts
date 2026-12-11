import { talk, type Talk } from './types'

/** Paris: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_PARIS: Record<string, Talk> = {
  'Fırıncı Lucien Usta': talk(
    ['Bonjour! Ben Lucien, Montmartre’ın en eski fırınındayım. Sabah dörtte hamura başlarım.', 'Bonjour! I’m Lucien, at Montmartre’s oldest bakery. I start on the dough at four in the morning.'],
    [
      [['Kruvasanın sırrı ne?', 'What’s the secret of a croissant?'], ['Soğuk tereyağı ve sabır. Hamuru katlarsın, dinlendirirsin, yine katlarsın.', 'Cold butter and patience. You fold the dough, let it rest, then fold it again.']],
      [['Bir tane de bana var mı?', 'Is there one for me too?'], ['Yolda üç tane düşürdüm. Bulursan hepsi senin!', 'I dropped three on the road. Find them and they’re all yours!']],
      [['Paris’i en güzel nereden görürüm?', 'Where can I see Paris at its best?'], ['Sacré-Cœur’ün merdivenlerinden, sabah erkenden. Bütün şehir uyanırken.', 'From the steps of Sacré-Cœur, early in the morning, while the whole city wakes up.']],
    ],
    [['Fırıncının sözü', 'The baker’s saying'], ['Hamur acele edeni sevmez; yol da öyle.', 'Dough doesn’t like a hurry; neither does the road.']],
  ),
  'Sahaf Odette': talk(
    ['Ben Odette. Bu yeşil kutu dedemden kaldı; içinde eski kitaplar, kartpostallar, haritalar.', 'I’m Odette. This green box was my grandfather’s; inside are old books, postcards and maps.'],
    [
      [['En eski kitabın hangisi?', 'Which is your oldest book?'], ['Sayfaları sararmış bir yol defteri. Seninkine benziyor, biliyor musun?', 'A travel notebook with yellowed pages. It looks like yours, you know?']],
      [['Kutuyu da satıyor musun?', 'Do you sell the box too?'], ['Ha! Kutu Seine’in malı; ben sadece bekçisiyim.', 'Ha! The box belongs to the Seine; I’m only its keeper.']],
      [['Nehrin kıyısında sıkılmaz mısın?', 'Don’t you get bored by the river?'], ['Hiç. Her gün başka bir tekne, başka bir yolcu geçer.', 'Never. Every day a different boat and a different traveller go by.']],
    ],
    [['Sahafın öğüdü', 'The bookseller’s advice'], ['Her kitap bir köprüdür; birinden geç, öbür yakaya var.', 'Every book is a bridge; cross one and reach the other bank.']],
  ),
}
