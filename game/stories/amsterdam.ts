import { talk, type Talk } from './types'

/** Amsterdam: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_AMSTERDAM: Record<string, Talk> = {
  'Stroopwafelci Henk Usta': talk(
    ['Goedemorgen! Ben Henk. Demirim hep sıcak, şurubum hep hazır.', 'Goedemorgen! I’m Henk. My iron is always hot, my syrup always ready.'],
    [
      [['Stroopwafel nasıl yenir?', 'How do you eat a stroopwafel?'], ['Çayın ya da kahvenin bardağının üstüne koy; buhar şurubu yumuşatır.', 'Put it on top of your cup of tea or coffee; the steam softens the syrup.']],
      [['Hiç yanlışlıkla iki tane yaptığın oldu mu?', 'Ever made two by mistake?'], ['Her gün! Fazlasını kanaldaki ördeklere vermem ama, merak etme.', 'Every day! Don’t worry, I don’t give the extras to the ducks.']],
      [['Bu tarifi kimden öğrendin?', 'Who taught you this recipe?'], ['Büyükannemden. Ölçüsü yok; elin şurubu tanır.', 'My grandmother. There are no measurements; your hand learns the syrup.']],
    ],
    [['Usta’nın sözü', 'The master’s saying'], ['İki ince gofret, arada biraz tatlılık: dostluk da böyledir.', 'Two thin waffles with a little sweetness between: friendship is like that.']],
  ),
  'Griet Teyze': talk(
    ['Ben Griet. Kırk yıldır bu kanalın kıyısındaki dar evde oturuyorum.', 'I’m Griet. I’ve lived in the narrow house on this canal for forty years.'],
    [
      [['Evlerin tepesindeki kancalar ne işe yarar?', 'What are the hooks at the top of the houses for?'], ['Eşyayı ipe bağlayıp pencereden içeri alırız; merdivenler dar, dolap sığmaz.', 'We tie furniture to a rope and haul it in through the window; the stairs are too narrow for a cupboard.']],
      [['Evler neden biraz eğik?', 'Why do the houses lean a bit?'], ['Hepsi kazıklar üstünde duruyor. Biz eğik değiliz, dünya düz değil!', 'They all stand on piles. We’re not crooked, the world isn’t straight!']],
      [['Köprü kalkınca ne yaparsın?', 'What do you do when the bridge goes up?'], ['Beklerim, tekneleri sayarım. Acele eden suya düşer.', 'I wait and count the boats. Whoever hurries falls in.']],
    ],
    [['Teyzenin öğüdü', 'Auntie’s advice'], ['Dar ev, geniş gönül.', 'A narrow house, a wide heart.']],
  ),
}
