import type { Prelude } from './types'

/**
 * Lagoon of the gulls (Stanley Park): the lagoon is too wide to jump, but gulls hover over it as wing rings.
 *  1. Four wing rings over the deadly lagoon, each within four tiles of the last: each gives one extra jump in the air.
 *  2. After the far bank a single ring hangs under a small ledge: a ring jump from the ground reaches it and the evil eye bead.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Martı Gölü: göl atlanmayacak kadar geniş, ama martılar kanat halkası olarak havada duruyor. Halkadan geçince havada bir kez daha zıplarsın; sonraki halkaya yönel.'],
  hintsEn: ['Gull Lagoon: the lagoon is too wide to jump, but the gulls hover over it as wing rings. Fly through a ring and you get one more jump in the air; head for the next ring.'],
  npcs: [{ name: 'Martı Bakıcısı Linden', look: 'ko2bbL', text: 'Martılar her sabah gölün üstüne halka halka dizilir; bir halkadan öbürüne bir kanat vuruşu yeter. Göl bittikten sonra küçük bir çıkıntının altında tek bir halka daha asılı: onu geçince tepeye çıkarsın.' }],
  npcsEn: [{ name: 'Linden the Gull Keeper', text: 'Every morning the gulls line up over the lagoon ring by ring; one wing beat takes you from each ring to the next. Past the lagoon a single ring hangs under a small ledge: fly through it and you can reach the top.' }],
  chunks: [
    [
      '                                                            ',
      '                                                            ',
      '                                                            ',
      '                                                            ',
      '                                                            ',
      '                                                            ',
      '                                                            ',
      '                                                            ',
      '                                                            ',
      '                                                            ',
      '                                                            ',
      '                                                            ',
      '                                                            ',
      '                                                   !        ',
      '                                                  ====      ',
      '                                                            ',
      '                   9   9                       9            ',
      '               9           9                                ',
      '                                                            ',
      ' ?  n                            F                          ',
      '############                   #############################',
      '############                   #############################',
      '############~~~~~~~~~~~~~~~~~~~#############################',
      '############################################################',
    ],
  ],
}
