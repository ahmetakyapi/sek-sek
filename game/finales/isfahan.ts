import type { Prelude } from './types'

/**
 * İsfahan meydan yolu: Ali Kapu'nun müzik odası, "nota plakaları" (Nakş-ı Cihan). Plakalar tek bir perde düzenini çevirir:
 * `[` perdesi plaka basılıyken açıktır, `]` perdesi plaka basılı değilken açıktır. Sıra: ilk plaka birinci perdeyi açar, ikinci plaka
 * (perde değişir) ikinci perdeyi açar, son perdeden önce yan yana iki plaka vardır: ikisine de basan basışı geri alır, yalnız biri
 * gerekir. Üç perdenin arkasında kademeli taş çıkıntıda nazar boncuğu. Bayraklar her perdeden sonra, düğme durumuyla saklanır.
 */
export const prelude: Prelude = {
  medal: 55,
  hints: [
    'Ali Kapu’nun müzik odası: plaka perdeleri çevirir. Birinci perde bir basışta açılır, ikincisi basışı geri alınca, üçüncüsü yine bir basışta. Yan yana iki plaka varsa yalnız birine bas, ikisi birbirini siler.',
  ],
  hintsEn: [
    'Ali Qapu’s music room: the plates flip the curtains. The first curtain opens on one press, the second when the press is undone, the third on a press again. If two plates sit side by side, step on only one: they cancel each other.',
  ],
  npcs: [{ name: 'Santurcu Farhad', look: 'ey3VwGg', text: 'Santurda iki sese birden vurursan ezgi karışır, plakalar da öyle: biri perdeyi açar, yanındaki geri kapatır. Yan yana iki plaka görürsen yalnız birine bas. Üç perdeden sonra yukarıda, basamakların ucunda bir göz parlıyor.' }],
  npcsEn: [{ name: 'Santur Player Farhad', text: 'Strike two notes of a santur at once and the tune blurs, and the plates are the same: one opens the curtain, its neighbour shuts it again. When you see two side by side, step on only one. Past the three curtains, up at the end of the steps, an eye is glowing.' }],
  chunks: [
    [
      '             [          ]                [                        ',
      '             [          ]                [                        ',
      '             [          ]                [                        ',
      '             [          ]                [                        ',
      '             [          ]                [                        ',
      '             [          ]                [                        ',
      '             [          ]                [                        ',
      '             [          ]                [                        ',
      '             [          ]                [                        ',
      '             [          ]                [                        ',
      '             [          ]                [                        ',
      '             [          ]                [                        ',
      '             [          ]                [                        ',
      '             [          ]                [                  !     ',
      '             [          ]                [                #####   ',
      '             [          ]                [                #####   ',
      '             [          ]                [             ########   ',
      '             [          ]                [             ########   ',
      '             [          ]                [          ###########   ',
      ' ?  n    _   [     _    ]  F   _  _  ^^  [   F  ^^  ########### ^ ',
      '##################################################################',
      '##################################################################',
      '##################################################################',
      '##################################################################',
    ],
  ],
}
