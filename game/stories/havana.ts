import { talk, type Talk } from './types'

/** Havana: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_HAVANA: Record<string, Talk> = {
  'Marakasçı Yoel Usta': talk(
    ['¡Hola! Ben Yoel. Habana Vieja’da marakas yaparım; su kabağını kurutur, içine tohum koyar, sapını takarım.', '¡Hola! I’m Yoel. I make maracas in Habana Vieja; I dry the gourd, put seeds inside and fit the handle.'],
    [
      [['İyi marakas nasıl anlaşılır?', 'How can you tell a good pair of maracas?'], ['Salladığında yağmur gibi ses vermeli, taş gibi değil. Tohum az olursa fısıldar, çok olursa bağırır.', 'When you shake them they should sound like rain, not like stones. Too few seeds and they whisper, too many and they shout.']],
      [['Bütün gün sallamaktan kolun yorulmuyor mu?', 'Doesn’t your arm get tired from shaking all day?'], ['Yorulur, sonra salsa başlar ve unuturum! Kolum yorulur ama ayaklarım hiç.', 'It does, then the salsa starts and I forget! My arms get tired, but my feet never do.']],
      [['Havana’da müzik ne zaman susar?', 'When does the music stop in Havana?'], ['Hiç! Gece Malecón’da gitar, sabah avluda trompet; uyurken bile birileri ritim tutar.', 'Never! A guitar on the Malecón at night, a trumpet in the courtyard in the morning; even while you sleep, someone keeps the rhythm.']],
    ],
    [['Yoel’in sözü', 'Yoel’s saying'], ['Ritmi kaçıran üzülmez; bir sonraki vuruşu bekler.', 'Whoever misses the beat doesn’t fret; they wait for the next one.']],
  ),
  'Caridad Teyze': talk(
    ['Ben Caridad. Balkonumdan bütün sokağı görürüm; aşağı bir şey sarkıtacaksan sepetimi iple indiririm.', 'I’m Caridad. From my balcony I can see the whole street; if I need something from below, I lower my basket on a rope.'],
    [
      [['Sepetle ne alıyorsunuz?', 'What do you buy with the basket?'], ['Ekmek, gazete, bazen de komşunun yolladığı bir tabak yemek. Merdiven inmeye gerek yok!', 'Bread, the newspaper, and sometimes a plate of food the neighbour sends up. No need to go down the stairs!']],
      [['Sepete hiç kedi bindi mi?', 'Has a cat ever ridden in the basket?'], ['Bir kez! Sokağın kedisi ekmeğin yanına kıvrılmış, yukarı kadar keyifle geldi.', 'Once! The street cat curled up next to the bread and rode all the way up in style.']],
      [['Evler neden bu kadar renkli?', 'Why are the houses so colourful?'], ['Güneş her rengi soldurur, biz de yeniden boyarız: pembe, sarı, mavi. Sokak bir gökkuşağı gibi olsun isteriz.', 'The sun fades every colour, so we paint again: pink, yellow, blue. We want the street to look like a rainbow.']],
    ],
    [['Caridad Teyze’nin öğüdü', 'Aunt Caridad’s advice'], ['Kapın açık olsun; komşu gelince sofra da genişler.', 'Keep your door open; when a neighbour comes, the table grows too.']],
  ),
}
