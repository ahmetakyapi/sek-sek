import type { Prelude } from './types'

/**
 * Ditan Parkı'nın Bahar Bayramı fener çarşısı. Plakaya (`_`) her yeni basış kırmızı fenerlerle (`[`) altın fenerleri (`]`)
 * yer değiştirir: biri yanarken öbürü söner.
 *  1. Kırmızı fener kapısı: plakaya bas, kapı söner, kuru havuzun üstüne altın fenerlerden köprü kurulur (öğretir).
 *  2. Altın fener kapısı: bayraktan sonraki plaka kapıyı söndürür; köprü de söner. Havuza inen sol duvarın dibindeki karanlık
 *     aralıkta (%) nazar boncuğunu bulur; havuzun sağındaki basamaktan çıkılır.
 *  3. Fener kulesi: kapıdan sonraki plaka altın basamakları yakar; taş kaidenin plakası onları söndürüp kırmızı basamakları
 *     yakar; sahneye çıkılır, öbür yandan basamaklarla inilir. Yanlış basış hiçbir yeri kilitlemez: her bölmede bir plaka var.
 */
export const prelude: Prelude = {
  medal: 55,
  hints: ['Fener çarşısı: plakaya her basışında kırmızı fenerler söner, altınlar yanar ya da tersi. Önündeki yola bakıp bas; yanlış bastıysan in, bir daha bas.'],
  hintsEn: ['The lantern fair: every time you step on a plate, the red lanterns go out and the gold ones light up, or the other way round. Look at the road ahead before you press; if you got it wrong, step off and press again.'],
  npcs: [{ name: 'Fenerci Chunhua Teyze', look: 'ko3esC', text: 'Bahar Bayramı’nda Ditan’ın fuarına bütün Pekin gelir; on beşinci gece Fener Bayramı’dır. Altın fenerler sönünce boş havuza bir in: sol duvarın dibindeki karanlık aralıkta mavi bir şey parlıyor.' }],
  npcsEn: [{ name: 'Auntie Chunhua the Lantern Maker', text: 'All of Beijing comes to the Ditan fair at Spring Festival; the fifteenth night is the Lantern Festival. When the gold lanterns go out, climb down into the empty pool: something blue glints in the dark gap at the foot of the left wall.' }],
  chunks: [
    [
      '            [                         ]                                 ',
      '            [                         ]                                 ',
      '            [                         ]                                 ',
      '            [                         ]                                 ',
      '            [                         ]                                 ',
      '            [                         ]                                 ',
      '            [                         ]                                 ',
      '            [                         ]                                 ',
      '            [                         ]                                 ',
      '            [                         ]                     ####        ',
      '            [                         ]                 [[[ ####        ',
      '            [                         ]                     ####        ',
      '            [                         ]              [[[    ######      ',
      '            [                         ]           _         ######      ',
      '            [                         ]           ##        ######      ',
      '            [                         ]                     ########    ',
      '            [                         ]       ]]]           ########    ',
      '            [                         ]                     ########    ',
      '            [                         ]    ]]]              ########    ',
      ' ? n    _   [                   F  _  ]  _                  ########    ',
      '################]]]]]]]]]]]]  ##########################################',
      '#############  %              ##########################################',
      '#############! %            ############################################',
      '########################################################################',
    ],
  ],
}
