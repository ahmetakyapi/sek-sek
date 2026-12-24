import type { Prelude } from './types'

/**
 * Valparaíso meydan yolu: iki kabin ve nazar boncuğu. Birinci kabin (Ascensor El Peral) çukurun üstünden plato'ya çıkarır; platoda kısa bir
 * kabin sütunun tepesine çıkarır, nazar boncuğu orada saklıdır (girişi görünür: kabin ve sütun gözün önünde). İkinci kabin plato'dan
 * rıhtıma indirir, bayrak orada.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Meydan yolu: ilk kabin seni düzlüğe çıkarır. Orada kısa bir kabin daha var: binmeden önce sütunun tepesine bak. Son kabin rıhtıma iner.'],
  hintsEn: ['The square road: the first cabin lifts you to the flat. There is a short cabin up there too: look at the top of the pillar before you board. The last cabin goes down to the wharf.'],
  npcs: [{ name: 'Meydancı Rosario', look: 'ky3bgH', text: 'Burası Valparaíso’nun meydanı; kabinler sabahtan akşama çıkar iner. Düzlükteki sütunun tepesinde bir göz parlar; oraya giden kısa kabini çoğu yolcu fark etmez.' }],
  npcsEn: [{ name: 'Rosario the Square Keeper', text: 'This is the square of Valparaíso; the cabins go up and down from morning till night. An eye glows at the top of the pillar on the flat; most travellers never notice the short cabin that goes there.' }],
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
