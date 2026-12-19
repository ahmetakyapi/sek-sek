import type { Prelude } from './types'

/**
 * MRT Kapıları: Taipei metrosunun hatları çift çift ışınlanma kapısıdır (`1` `2` `3`). Üç boşluk dash'le aşılamaz.
 *  1. Başlangıç peronunda iki kapı: `1` yan bir adaya çıkar (nazar boncuğu orada, ama ana hat değil), `2` ana hatta bağlanır.
 *  2. Ana hatta çıkınca ikinci adada bir kapı daha (`3`) son perona götürür.
 *  Doğru sıra: kapıdan geç, çıkışta yürüme, öteki kapıyı bul. Dar adada hızla koşma: kapı hızı korur.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['MRT Kapıları: boşluklar aşılmaz, hatlar çift çift kapıdır. Soldaki kapı yan bir durağa çıkar; sağdaki ana hatta bağlanır, orada bir kapı daha var. Çıkınca dur, yavaş yürü.'],
  hintsEn: ['MRT Gates: the gaps cannot be jumped, the lines are pairs of gates. The left gate leads to a side stop; the right one joins the main line, where another gate waits. Stop on arrival and walk slowly.'],
  npcs: [{ name: 'Kontrolör Bay Kuo', look: 'amca', text: 'Metroda yanlış hat yok, uzun hat var: soldaki kapı yan durağa çıkar, orada bir şey parlıyor. Ana hat sağdaki kapıdan başlar. Kapıdan çıkınca dur, yoksa hız seni kıyıdan atar.' }],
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
