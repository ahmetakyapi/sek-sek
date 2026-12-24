import { talk, type Talk } from './types'

/** Viyana: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_VIYANA: Record<string, Talk> = {
  'Pastacı Leopold Usta': talk(
    ['Grüß Gott! Ben Leopold. Pastanemde çikolata hiç soğumaz, kahve hiç bitmez.', 'Grüß Gott! I’m Leopold. In my café the chocolate never cools and the coffee never runs out.'],
    [
      [['Sachertorte’nin sırrı ne?', 'What’s the secret of Sachertorte?'], ['Reçel ince, çikolata parlak olacak. Bir de yanında bol krem şanti!', 'The jam thin, the chocolate glossy. And plenty of whipped cream on the side!']],
      [['Bir dilimi şimdi yiyebilir miyim?', 'Can I eat a slice now?'], ['Önce yoldaki üç dilimi bul. Sonra hepsini aynı tabakta ye!', 'First find the three slices on the road. Then eat them all off one plate!']],
      [['Viyana’da kahve nasıl içilir?', 'How do you drink coffee in Vienna?'], ['Acele etmeden, yanında bir bardak suyla. Kahvehanede gazete okurken saatler geçer.', 'Without hurrying, with a glass of water alongside. In a coffee house, hours pass over a newspaper.']],
    ],
    [['Pastacının sözü', 'The confectioner’s saying'], ['İyi pasta da iyi yol da katman katman yapılır.', 'Good cake and a good road are both made layer by layer.']],
  ),
  'Kathi Teyze': talk(
    ['Ben Kathi. Her sabah Stephansdom’un önünden geçer, damındaki renkli kiremitleri sayarım. Hiç bitiremedim!', 'I’m Kathi. Every morning I walk past Stephansdom and count the tiles on its roof. I’ve never finished!'],
    [
      [['Çatıda ne resmi var?', 'What picture is on the roof?'], ['Renkli bir zikzak ve bir yanında arma kartalı. Güneşte göz kamaştırır.', 'A colourful zigzag and, on one side, the crest’s eagle. It dazzles in the sun.']],
      [['Kuleye kaç basamak?', 'How many steps up the tower?'], ['Üç yüzden fazla. Sayarken vals söylersen yorulmazsın!', 'More than three hundred. Hum a waltz while you count and you won’t get tired!']],
      [['Viyana’yı güzel yapan ne?', 'What makes Vienna lovely?'], ['Müzik. Sokakta, sarayda, kahvehanede; her yerde biri çalar.', 'Music. In the streets, in the palaces, in the coffee houses; someone is always playing.']],
    ],
    [['Teyzenin öğüdü', 'Auntie’s advice'], ['Yorulunca dur, dinle; şehir sana bir şarkı söyler.', 'When you’re tired, stop and listen; the city will sing you a song.']],
  ),
}
