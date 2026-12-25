import { talk, type Talk } from './types'

/** Agra: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_AGRA: Record<string, Talk> = {
  'Kakma Ustası Farhan': talk(
    ['Hoş geldin {rol}! Ben Farhan. Taşı taşa gömerim; işim bitince ortada iş yokmuş gibi görünür. En güzel övgü odur.', 'Welcome, {rol}! I’m Farhan. I set stone into stone; when I am done it looks as if nothing was done at all. That is the finest praise.'],
    [
      [['Bir çiçek ne kadar sürer?', 'How long does one flower take?'], ['Küçük bir yaprak bir sabah, bütün bir nilüfer birkaç gün. Çiçeğin kendisi daha hızlı açar, onunla yarışmam.', 'A small petal takes a morning, a whole lotus a few days. The real flower opens faster, so I do not race it.']],
      [['Hiç yanlış renk koydunuz mu?', 'Have you ever used the wrong colour?'], ['Bir kez yeşil bir gül yaptım. Müşteri bayıldı; şimdi herkes yeşil gül istiyor, ben kırmızıyı özlüyorum.', 'Once I made a green rose. The customer adored it; now everyone wants green roses, and I miss the red ones.']],
      [['Artan taşları ne yapıyorsunuz?', 'What do you do with the leftover stones?'], ['Çırağım cebine doldurur. Geçen gün evinin eşiğini gördüm: kırıntılardan bir tavus kuşu dizmiş. Yarın ona büyük masayı vereceğim.', 'My apprentice fills his pockets with them. The other day I saw his doorstep: a peacock, laid out of crumbs. Tomorrow I am giving him the big table.']],
    ],
    [['Farhan’ın tezgâhı', 'Farhan’s bench'], ['Ek yerini saklayan ustalık değil, sabırdır.', 'It is not skill that hides the seam; it is patience.']],
  ),
  'Şekerci Rukhsana': talk(
    ['Gel {rol}, bir parça petha al. Ben Rukhsana. Havuzun başında satarım; akşam olunca ay da müşterim olur.', 'Come, {rol}, have a piece of petha. I’m Rukhsana. I sell it beside the pool, and in the evening even the moon is my customer.'],
    [
      [['Petha neden saydam?', 'Why is petha see-through?'], ['Kabağı şerbette uzun uzun kaynatırız, içindeki bütün telaş gider. Geriye ışığı geçiren bir şey kalır.', 'We simmer the gourd in syrup for a long, long time until all its hurry is gone. What is left lets the light through.']],
      [['Siyah Tac gerçekten var mıydı?', 'Was there really a Black Taj?'], ['Eski bir gezgin yazmış, herkes sevmiş. Kazdılar, siyah mermer çıkmadı; bahçe çıktı. Ben bahçeyi tercih ederim, gölgesi var.', 'An old traveller wrote of it and everyone loved the story. They dug and found no black marble; they found a garden. I prefer the garden, it has shade.']],
      [['Geceleri burada korkmuyor musunuz?', 'Aren’t you afraid here at night?'], ['Korkmam. Kızım küçükken sudaki aya el sallardı, ay da ona sallardı. O büyüdü, ay hâlâ sallıyor.', 'No. When my daughter was little she used to wave at the moon in the water, and it waved back. She has grown up, and the moon is still waving.']],
    ],
    [['Rukhsana’nın tepsisi', 'Rukhsana’s tray'], ['Aradığını bulamazsan bulduğuna bir bak; belki daha serindir.', 'If you cannot find what you seek, look at what you found; it may have better shade.']],
  ),
}
