import type { Prelude } from './types'

/**
 * Mills Mount Bataryası: Öğle Topu'nun fitili. Plaka düğmesi iki durumludur: yanıkken (açık) `[` kapı açılır, `]` basamaklar ve
 * ikinci kapı katılaşır; sönükken tersi. Her plakaya basış durumu çevirir.
 *  1. Soldaki plaka (üstüne basılır): birinci kapı açılır, ışıklı basamaklar yanar, ikinci kapı kapanır (geri dönmek için kapan yok:
 *     bayrak ışıklı durumda saklanır).
 *  2. Basamaklar yalnız plaka yanıkken var: namlunun (topun gövdesinin) üstüne çıkılır, nazar boncuğu namlunun üstünde. Namlunun
 *     altından ritim taşlarıyla dikenli hendek geçilir (Hogmanay'de kale ışığı gibi sırayla yanıp söner).
 *  3. Sağdaki plaka durumu çevirir: basamaklar söner, birinci kapı kapanır, ikinci kapı açılır. Önce nazara çık, sonra plakaya bas.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Mills Mount Bataryası: soldaki plaka kapıyı açar ve basamakları yakar. Sağdaki plaka basamakları söndürür, ileri kapıyı açar. Basamaklar yanıkken namlunun üstüne bak; saat bire daha zaman var.'],
  hintsEn: ['Mills Mount Battery: the left plate opens the gate and lights the steps. The right plate puts the steps out and opens the gate ahead. Look on top of the barrel while the steps are lit; it is not one o’clock yet.'],
  npcs: [{ name: 'Topçu Ailsa Teyze', look: 'teyze', text: 'Her gün saat birde fitili ben yakarım: Kale’den Leith limanına dek gemiler saatini bununla ayarlar. Önce soldaki plakaya bas, basamaklar yanar. Namlunun üstüne çıkmadan sağdaki plakaya basma: basamaklar sönünce orası kapanır. Bir de top silinirken bazen bir boncuk düşer; ben bulamadım, sen bak.' }],
  npcsEn: [{ name: 'Ailsa the Gunner', text: 'I light the fuse at one o’clock every day: from the castle to the port of Leith, ships set their clocks by it. Press the left plate first and the steps light up. Don’t press the right plate before you climb on top of the barrel: once the steps go out, that place closes. When the gun is polished a bead sometimes falls off; I never found it, you take a look.' }],
  chunks: [
    [
      '                [                                  ]                  ',
      '                [                                  ]                  ',
      '                [                                  ]                  ',
      '                [                                  ]                  ',
      '                [                                  ]                  ',
      '                [                                  ]                  ',
      '                [                                  ]                  ',
      '                [                                  ]                  ',
      '                [                                  ]                  ',
      '                [                                  ]                  ',
      '                [                                  ]                  ',
      '                [                   !              ]                  ',
      '                [             ###########          ]                  ',
      '                [             ###########          ]                  ',
      '                [          ]]                      ]                  ',
      '                [                                  ]                  ',
      '                [       ]]                         ]                  ',
      '                [                                  ]                  ',
      '                [    ]]                            ]                  ',
      '  ?   n     _   [  F            {{  }}  {{    _    ]   ^^             ',
      '##############################              ##############XXX  XXX ###',
      '##############################^^^^^^^^^^^^^^##########################',
      '##########################################################^^^^^^^^^###',
      '######################################################################',
    ],
  ],
}
