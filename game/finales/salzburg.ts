import type { Prelude } from './types'

/**
 * Hellbrunn Su Oyunları: prens-başpiskoposun yazlık sarayının bahçesinde fıskiyeler oyuncuyu havaya kaldırır (yükselen hava `V`).
 *  1. Uçurumun üstünde üç su sütunu: sütuna gir, tepesinde asılı kalırsın; yana süzülüp bir sonrakine geç (aralar 2 karo).
 *  2. Ortadaki sütun öbürlerinden uzundur: tepesindeki küçük sahanlıkta nazar boncuğu var.
 *  3. Son sütundan sağdaki yüksek taş terasa çık, basamaklarla in.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Hellbrunn’un su oyunları: fıskiyenin içine gir, tepesinde asılı kalırsın; oradan yana süzül. Ortadaki uzun sütunun tepesinde bir sürpriz var.'],
  hintsEn: ['The trick fountains of Hellbrunn: step into a jet and you hang at its top; drift sideways from there. Something waits on top of the tall middle jet.'],
  npcs: [{ name: 'Bahçıvan Sepp', look: 'ey1hwCw', text: 'Hellbrunn’da prens-başpiskopos misafirlerini taş masaya oturtur, gizli fıskiyeleri açtırırdı; bizimkiler dostça kaldırır. Üç sütuna sırayla gir. Ortadaki uzun olanın tepesinde küçük bir sahanlık var: nazar boncuğu orada, kenarlara dikkat et.' }],
  npcsEn: [{ name: 'Gardener Sepp', text: 'At Hellbrunn the prince-archbishop sat his guests at a stone table and had the hidden jets switched on; ours lift you kindly. Step into the three jets in turn. On top of the tall middle one there is a small ledge: the evil eye bead waits there, mind the edges.' }],
  chunks: [
    [
      '                                                              ',
      '                                                              ',
      '                                                              ',
      '                                                              ',
      '                                                              ',
      '                      VV                                      ',
      '                      VV !                                    ',
      '                      VV===                                   ',
      '                      VV                                      ',
      '                      VV                                      ',
      '                      VV                                      ',
      '                  VV  VV  VV                                  ',
      '                  VV  VV  VV     ^  F                         ',
      '                  VV  VV  VV###############                   ',
      '                  VV  VV  VV###############                   ',
      '                  VV  VV  VV###############                   ',
      '                  VV  VV  VV##################                ',
      '                  VV  VV  VV##################                ',
      '                  VV  VV  VV#####################             ',
      ' ?  n    F        VV  VV  VV#####################F   ^        ',
      '##################VV  VV  VV##################################',
      '##################VV  VV  VV##################################',
      '##################~~~~~~~~~~##################################',
      '##################~~~~~~~~~~##################################',
    ],
  ],
}
