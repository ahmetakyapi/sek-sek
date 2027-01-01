import type { Prelude } from './types'

/**
 * MRT Kapıları: Taipei metrosunun hatları çift çift ışınlanma kapısıdır (`1` `2` `3`). Üç boşluk dash'le aşılamaz.
 *  1. Başlangıç peronunda iki kapı: `1` başlangıcın üstündeki yan durağa çıkar (nazar boncuğu orada, ama ana hat değil; kenarından geri inilir), `2` ana hattın üst peronuna.
 *  2. Son kapı (`3`) suyun ötesinde: şehrin tahterevallisine yukarıdan inip fırlamak gerekir (ölçüler 1. parçanın sulu çukuruyla aynı).
 *  Kapıdan çıkınca dur: kapı hızı korur.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['MRT Kapıları: soldaki yan durağa, sağdaki ana hatta çıkar. Son kapı suyun ötesinde: tahterevalliye yukarıdan in, karşıya fırla.'],
  hintsEn: ['MRT Gates: the left leads to a side stop, the right to the main line. The last gate is across the water: drop onto the seesaw and launch over.'],
  npcs: [{ name: 'Kontrolör Bay Kuo', look: 'eo3CsPg', text: 'Bizim metroda yemek içmek yasaktır, sakız bile! O yüzden pırıl pırıldır. Soldaki kapı yan durağa çıkar, orada bir şey parlıyor; ana hat sağdaki kapıdan başlar. Kapıdan çıkınca dur, yoksa hız seni kıyıdan atar.' }],
  npcsEn: [{ name: 'Inspector Mr. Kuo', text: 'No food or drink on our metro, not even chewing gum! That is why it shines. The left gate leads to a side stop where something glints; the main line starts at the right gate. Stop when you step out, or your speed throws you off the edge.' }],
  chunks: [
    [
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '   !   1                                                                ',
      '  #########                                                             ',
      '  #########                                                             ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                         2   F                                          ',
      '                       ###########                                      ',
      '                       ###########            ######                    ',
      '                       ###########            ###### 3                  ',
      '                       ###########            ########                  ',
      ' ?  n  1   2           ###########  ëëÏëë     ########            3     ',
      '#############          ###########            ########         #########',
      '#############          ###########            ########         #########',
      '#############~~~~~~~~~~###########~~~~~~~~~~~~########~~~~~~~~~#########',
      '#############~~~~~~~~~~###########~~~~~~~~~~~~########~~~~~~~~~#########',
    ],
  ],
}
