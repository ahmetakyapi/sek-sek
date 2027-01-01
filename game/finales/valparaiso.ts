import type { Prelude } from './types'

/**
 * Valparaíso meydan yolu: üç kabin, renkli kapı ve nazar boncuğu. Birinci kabin (Ascensor El Peral) çukurun üstünden platoya çıkarır. Platonun renkli kapısı
 * kapalıdır: kısa kabin sütunun tepesine çıkarır, oradaki plaka kapıyı açar. Kapı açılınca iki yol var: aşağıdaki kabin rıhtıma iner ya da
 * sütundan ritim taşlarıyla nazar boncuğunun duran taşına geçilir; oradan rıhtıma atlanır.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Meydan yolu: düzlükte kapı kapalı, plakası sütunun tepesinde. Kapı açılınca iki yol var: kabin ya da ritim taşları.'],
  hintsEn: ['The square road: the gate on the flat is shut and its plate is on top of the pillar. Once open there are two ways: the cabin or the rhythm stones.'],
  npcs: [{ name: 'Meydancı Rosario', look: 'ky3bgH', text: 'Burası Valparaíso’nun meydanı; kabinler sabahtan akşama çıkar iner. Kapı açılınca çoğu yolcu hemen aşağı iner; yanıp sönen taşların ucundaki parıltıyı gören azdır.' }],
  npcsEn: [{ name: 'Rosario the Square Keeper', text: 'This is the square of Valparaíso; the cabins go up and down from morning till night. Once the gate opens most travellers hurry down; few notice the glint beyond the blinking stones.' }],
  chunks: [
    [
      '                                             [                          ',
      '                                             [                          ',
      '                                             [          !               ',
      '                                             [     }}  ###              ',
      '                                   İ     _   [{{                        ',
      '                                    #######  [                          ',
      '                                    #######  [                          ',
      '                                    #######  [                          ',
      '                                    #######  [                          ',
      '                        İ   F ÇÇ    #######  [   ÇÇÇ                    ',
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
