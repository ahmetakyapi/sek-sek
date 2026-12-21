import type { Prelude } from './types'

/**
 * Valparaíso meydan yolu: iki kabin ve nazar boncuğu. Birinci kabin (Ascensor El Peral) çukurun üstünden plato'ya çıkarır; platoda kısa bir
 * kabin sütunun tepesine çıkarır, nazar boncuğu orada saklıdır (girişi görünür: kabin ve sütun gözün önünde). İkinci kabin plato'dan
 * rıhtıma indirir, bayrak orada.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Meydan yolu: ilk kabin seni plato’ya çıkarır; plato’da kısa bir kabin daha var, sütunun tepesine bakmadan geçme. Son kabin seni rıhtıma indirir.'],
  hintsEn: ['The square road: the first cabin takes you up to the plateau; there is a short cabin more up there, don’t pass without looking at the top of the pillar. The last cabin lowers you to the wharf.'],
  npcs: [{ name: 'Meydancı Rosario', look: 'amca', text: 'Burası Valparaíso’nun meydanı; kabinler sabahtan akşama çıkar iner. Plato’daki sütunun tepesinde bir göz parlar, onu görmeyen kabini kaçırır.' }],
  npcsEn: [{ name: 'Rosario the Square Keeper', text: 'This is the square of Valparaíso; the cabins go up and down from morning till night. An eye glows at the top of the pillar on the plateau, and whoever misses it misses the cabin.' }],
  chunks: [
    [
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                   İ   !                                ',
      '                                    #######                             ',
      '                                    #######                             ',
      '                                    #######                             ',
      '                                    #######                             ',
      '                        İ     ÇÇ    #######      ÇÇÇ                    ',
      '                          #######################                       ',
      '                          #######################                       ',
      '                          #######################                       ',
      '                          #######################                       ',
      '                          #######################                       ',
      '                          #######################                       ',
      '                          #######################                       ',
      '                          #######################                       ',
      '                          #######################                       ',
      ' ?  n         ÇÇÇ         #######################          İF           ',
      '#################         #######################          #############',
      '#################         #######################          #############',
      '#################         #######################          #############',
      '#################         #######################          #############',
    ],
  ],
}
