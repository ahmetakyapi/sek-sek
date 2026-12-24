import type { Prelude } from './types'

/**
 * Times Square, gece: ışıklı panolar ritimle yanıp söner ({ ve } iki takım, 1,6 sn'de bir yer değiştirir). Meydanın ortası
 * dikenli bir kazı çukuru; panolar çukurun üstünde basamak olur: yanıp sönen kaybolur, öbürü belirir, belirirken üstüne
 * zıplanır. Bayraktan sonra üç pano yukarı çıkar, yüksek bir çıkıntıya varılır. Nazar boncuğu çıkıntının solunda, en üst
 * panonun da üstünde duran taş kornişin tepesinde: çıkıntıdan zıplayan alır.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Times Square: ışıklı panolar ritimle yanar söner. Yanıp sönen pano az sonra kaybolur, öbürü belirir: belirirken üstüne zıpla, çukura düşme.'],
  hintsEn: ['Times Square: the billboards flash on and off in rhythm. The flashing one will soon disappear and the other appears: jump onto it as it appears, and don’t fall into the pit.'],
  npcs: [{ name: 'Panocu Eddie', look: 'eo2srTt', text: 'Kırk yıldır bu meydanın ışıklı panolarını yakarım; hepsi aynı ritimle yanar söner, gece gündüz hiç durmaz. Yukarıdaki çıkıntıya varınca sola bak: kornişin tepesinde mavi bir parıltı var.' }],
  npcsEn: [{ name: 'Eddie the Sign Man', text: 'For forty years I’ve lit the billboards of this square; they all flash on and off to the same rhythm, day and night, without stopping. When you reach the high ledge, look to the left: there’s a blue glint on top of the cornice.' }],
  chunks: [
    [
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                 !                      ',
      '                                                 ##                     ',
      '                                                                        ',
      '                                                     ########           ',
      '                                                                        ',
      '                                                  {{                    ',
      '                                                                        ',
      '                                               }}                       ',
      '                                                                        ',
      '                        {{                  {{                          ',
      '                {{  }}      }}                                          ',
      '   ?   n                              F                                 ',
      '##############                  ########################################',
      '##############^^^^^^^^^^^^^^^^^^########################################',
      '########################################################################',
      '########################################################################',
    ],
  ],
}
