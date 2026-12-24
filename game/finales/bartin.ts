import type { Prelude } from './types'

/**
 * Amasra Kalesi ve Kemere Köprüsü: üç kapı mandalı (plaka `_`) iki takımı yer değiştirir (`[` baştan katı, `]` baştan boş).
 * Birinci mandal kale kapısını (`[`) açar, Kemere'nin tahta tabliyesini (`]`) kurar, ikinci kapıyı (`]`) kapatır. İkinci
 * mandal ikinci kapıyı açar; kale avlusunda taş basamaklar (`[`) belirir. Üçüncü mandal son kapıyı açar, ikinci tabliyeyi
 * kaldırır. Tabliyeden düşen denizde yüzer, kıyıya çıkar. Kapan yok: her mandala iki yandan da basılır.
 * Nazar boncuğu avlunun doğu surunda, mazgal deliğinde: ikinci mandaldan sonra beliren basamaklarla tırmanan alır.
 */
export const prelude: Prelude = {
  medal: 30, // ölçüldü: meydan yolu çözücüde 11,9 sn × 1,2 + boss 14 sn
  hints: ['Kale kapılarının mandalları: her mandal bir kapıyı açarken öbürünü kapatır, Kemere’nin tabliyesini kurar ya da kaldırır. Önce bak, sonra bas!'],
  hintsEn: ['The levers of the castle gates: each lever opens one gate while it closes another, and lays or lifts the deck of the Kemere bridge. Look first, then step!'],
  npcs: [
    {
      name: 'Kale Bekçisi Rüştü',
      look: 'ey3kgDm',
      text: 'Ceneviz gemileri bu surlara yanaşırdı. Mandala bastın mı bir kapı açılır, öbürü kapanır; Kemere’nin tahtası da onlarla kurulur. Avluya girince hemen koşma: taş basamaklar seni doğu surundaki mazgala çıkarır, orada bir göz parlıyor.',
    },
  ],
  npcsEn: [
    {
      name: 'Rüştü the Castle Warden',
      text: 'Genoese ships used to moor by these walls. Step on a lever and one gate opens while another shuts; the planks of the Kemere bridge are laid with them. When you enter the courtyard, don’t rush: the stone steps take you up to the arrow slit in the east wall, where an eye is shining.',
    },
  ],
  chunks: [
    [
      '            #################             #################    ',
      '            #################             #################    ',
      '            #################             #################    ',
      '            #################             #################    ',
      '            #################             #################    ',
      '            #################             #################    ',
      '            #################             #################    ',
      '            #################             #################    ',
      '            #################             #################    ',
      '            #################             #################    ',
      '            #################                ##############    ',
      '            #################              ! ##############    ',
      '             [              ]           [[#################    ',
      '             [              ]                            [     ',
      '             [              ]        [[                  [     ',
      '             [              ]                            [     ',
      '             [              ]     [[                     [     ',
      '             [              ]                            [     ',
      '             [              ]  [[                        [     ',
      ' ?  n    _   [           _  ]  ##                    _   [     ',
      '#################]]]]]########################[[[[[############',
      '#################WWWWW########################WWWWW############',
      '#################WWWWW########################WWWWW############',
      '###############################################################',
    ],
  ],
}
