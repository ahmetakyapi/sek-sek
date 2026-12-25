import type { Prelude } from './types'

/**
 * Ushuaia meydan yolu: Les Éclaireurs feneri. Aynı üç horoz iki katta zıt anlama gelir: altta ortadakine değme, üstte ortadakini fren gibi kullan.
 * Taş, sen horoza değince durur; taşın neresinde durduğun, asılı bacanın altına gelip gelmediğini belirler. Nazar boncuğu üst katın sol balkonunda.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Les Éclaireurs: Horoza değince rüzgâr da taş da durur. Üst katta taşın kuyruğunda kal, asılı bacanın tam altında durdur.'],
  hintsEn: ['Les Éclaireurs: Touch the middle cock and both wind and stone stop. On the upper level stay at the tail of the stone and stop it right below the hanging shaft.'],
  npcs: [{ name: 'Fener Boyacısı Delfina', look: 'kg4PsF', text: 'Feneri kırmızı, beyaz, kırmızı boyarım; rüzgâr boyayı bekler, ben rüzgârı. Üst katın sol ucunda küçük bir balkon var. Taşı durdurmayı unutan herkes oraya varır, bazen iyi ki unuttum der.' }],
  npcsEn: [{ name: 'Delfina the Lighthouse Painter', text: 'I paint the lighthouse red, white and red; the wind waits for the paint and I wait for the wind. At the left end of the upper level there is a small balcony. Everyone who forgets to stop the stone ends up there, and some are glad they forgot.' }],
  chunks: [
    [
      '                     #                              ',
      '                     #                              ',
      '                     #                              ',
      '                     #                              ',
      '                     #   ###################        ',
      '                     #   ###################        ',
      '                     #   #                ##        ',
      '                     #   #                ##        ',
      '                     #   #                ##        ',
      '                                          ##  ##    ',
      '                                          ##  ##    ',
      '            !               ŵ      ŵ      ##  ##    ',
      '           ####|             ŴŴŴŴŴŴŴ###   ##  ##    ',
      '                                      #   ##  ##    ',
      '                                      #   ##  ####  ',
      '                                      #   ##  ####  ',
      '               ŵ                      #   ##  ####  ',
      '                                      #   ##  ####  ',
      '                                          ##  ####  ',
      '    ?  n               ŵ           F      ##  ####  ',
      '##############ŴŴŴŴŴ               ##################',
      '##############                    ##################',
      '##############~~~~~~~~~~~~~~~~~~~~##################',
      '##############~~~~~~~~~~~~~~~~~~~~##################',
    ],
  ],
}
