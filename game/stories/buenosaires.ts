import { talk, type Talk } from './types'

/** Buenos Aires: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_BUENOSAIRES: Record<string, Talk> = {
  'Alfajorcu Osvaldo Usta': talk(
    ['¡Buen día! Ben Osvaldo. La Boca’da kırk yıldır alfajor yaparım; bisküviyi fırından alır, arasına dulce de leche sürer, çikolataya batırırım.', '¡Buen día! I’m Osvaldo. I’ve made alfajores in La Boca for forty years; I take the biscuits out of the oven, spread dulce de leche between them and dip them in chocolate.'],
    [
      [['Dulce de leche nasıl yapılır?', 'How is dulce de leche made?'], ['Sütü şekerle saatlerce, hiç acele etmeden karıştırarak kaynatırsın; karamel rengini alınca hazırdır. Sabırsızın tenceresi taşar!', 'You simmer milk with sugar for hours, stirring without any hurry; when it turns the colour of caramel, it’s ready. The impatient cook’s pot boils over!']],
      [['Bir günde kaç alfajor yersiniz?', 'How many alfajores do you eat in a day?'], ['Resmî olarak bir. Ama tadına bakmak sayılmaz, değil mi?', 'Officially, one. But tasting doesn’t count, does it?']],
      [['Evlerin renkleri nereden geliyor?', 'Where do the colours of the houses come from?'], ['Dedelerimiz liman işçisiydi; tersanede gemiden artan boyayı eve getirirlerdi. Bir duvar mavi, öbürü sarı oldu; La Boca böyle renklendi.', 'Our grandfathers were dock workers; they brought home the paint left over from the ships. One wall went blue, the next yellow; that’s how La Boca got its colours.']],
    ],
    [['Osvaldo’nun sözü', 'Osvaldo’s saying'], ['İyi dulce de leche de iyi dostluk da yavaş yavaş pişer.', 'Good dulce de leche and good friendship both take time.']],
  ),
  'Vatman Norma': talk(
    ['Ben Norma. Línea A’da yıllarca tren sürdüm; Plaza de Mayo’dan çıkıp şehrin altında batıya giderdik.', 'I’m Norma. I drove trains on Línea A for years; we set off from Plaza de Mayo and ran west under the city.'],
    [
      [['Ahşap vagonlar nasıldı?', 'What were the wooden cars like?'], ['Kapılarını elle açardık, içi cilalı ahşap ve sarı lambalıydı. Tünelde giderken tahta tahta gıcırdardı, bir şarkı gibi.', 'We opened the doors by hand, and inside it was all varnished wood and yellow lamps. In the tunnel the boards creaked one by one, like a song.']],
      [['Hayalet istasyonda gerçekten hayalet var mı?', 'Are there really ghosts in the ghost station?'], ['Hayalet yok, ama bir kez peronda bir kedi gördüm. Bana öyle bir baktı ki biletini sormaya cesaret edemedim!', 'No ghosts, but once I saw a cat on the platform. It gave me such a look that I didn’t dare ask for its ticket!']],
      [['En sevdiğiniz durak hangisiydi?', 'Which stop did you like best?'], ['Perú istasyonu. Eski hâline göre yeniden düzenlendi; oraya inen yolcu yüz yıl öncesine yolculuk eder.', 'Perú station. It was restored to its old look; a passenger who steps off there travels a hundred years back in time.']],
    ],
    [['Norma Teyze’nin öğüdü', 'Aunt Norma’s advice'], ['Tren kaçarsa koşma; ardından bir başkası gelir.', 'If you miss the train, don’t run; another one always comes along.']],
  ),
}
