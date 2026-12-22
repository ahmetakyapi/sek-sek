import type { Prelude } from './types'

/**
 * MRT Kapıları: Taipei metrosunun hatları çift çift ışınlanma kapısıdır (`1` `2` `3`). Üç boşluk dash'le aşılamaz.
 *  1. Başlangıç peronunda iki kapı: `1` yan bir adaya çıkar (nazar boncuğu orada, ama ana hat değil), `2` ana hatta bağlanır.
 *  2. Ana hatta çıkınca ikinci adada bir kapı daha (`3`) son perona götürür.
 *  Doğru sıra: kapıdan geç, çıkışta yürüme, öteki kapıyı bul. Dar adada hızla koşma: kapı hızı korur.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['MRT Kapıları: bu boşluklar atlanmaz, aynı renkli iki kapı birbirine çıkar. Soldaki kapı bir yan durağa, sağdaki ana hatta gider. Kapıdan çıkınca dur, sonraki kapının rengine bak.'],
  hintsEn: ['MRT Gates: these gaps cannot be jumped; two gates of the same colour lead to each other. The left gate goes to a side stop, the right one to the main line. Stop when you come out and check the colour of the next gate.'],
  npcs: [{ name: 'Kontrolör Bay Kuo', look: 'amca', text: 'Metroda yanlış hat yoktur, yalnız yol uzar: soldaki kapı yan durağa çıkar, orada bir şey parlıyor. Ana hat sağdaki kapıdan başlar. Kapıdan çıkınca dur, yoksa hız seni kıyıdan atar.' }],
  npcsEn: [{ name: 'Inspector Mr. Kuo', text: 'On the metro there is no wrong line, only a long one: the left gate leads to a side stop where something glints. The main line starts at the right gate. Stop when you step out, or your speed throws you off the edge.' }],
  chunks: [
    [
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      ' ?  n     1   2             F 1  !             2  3              3    ',
      '#################          ########          ########          #######',
      '#################          ########          ########          #######',
      '#################~~~~~~~~~~########~~~~~~~~~~########~~~~~~~~~~#######',
      '#################~~~~~~~~~~########~~~~~~~~~~########~~~~~~~~~~#######',
    ],
  ],
}
