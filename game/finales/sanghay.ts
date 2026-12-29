import type { Prelude } from './types'

/**
 * Metro aktarması (Halk Meydanı İstasyonu): üç ışınlanma kapısı çifti; kapının önünde koşarak gir, hız korunur.
 *  1. Sol perondaki 1. hat çukurun ortasındaki adaya çıkarır (adada iki diken, 2. hatta koşarak aktar).
 *  2. Adadaki 2. hat karşı perona indirir. 3. hat (sol peronda) yüksekteki gizli durağa, nazar boncuğuna çıkarır; geri dönüşü aynı kapıdır.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Shanghai metrosunun aktarma durağı: kapıya yaklaş, ışınlan. Birinci hat ortadaki adaya, ikinci hat karşı perona, üçüncü hat yüksekteki durağa gider.'],
  hintsEn: ['The Shanghai metro interchange: step into a gate to ride. Line one goes to the middle island, line two to the far platform, line three to the stop up high.'],
  npcs: [{ name: 'Peron Görevlisi Mingyu', look: 'eg2csA', text: 'Hatlar renkli: turkuaz adaya, mercan karşı perona, altın yüksekteki küçük durağa gider. Adada iki diken var ve kapıdan koşarak çıkarsın: hemen zıpla.' }],
  npcsEn: [{ name: 'Platform Guard Mingyu', text: 'The lines are colour-coded: turquoise to the island, coral to the far platform, gold to the little stop up high. There are two spikes on the island and you come out running, so hop them.' }],
  chunks: [
    [
      '                                                              ',
      '                                                              ',
      '                                                              ',
      '                                                              ',
      '                                                              ',
      '                                                              ',
      '                                                              ',
      '                                                              ',
      '    3  !                                                      ',
      '  #######                                                     ',
      '                                                              ',
      '                                                              ',
      '                                                              ',
      '                             1  ^^  2                         ',
      '                            ###########                       ',
      '                            ###########                       ',
      '                                                              ',
      '                                                              ',
      '                                                              ',
      ' ? n    1     3  F                                F 2         ',
      '####################                          ################',
      '####################^^^^^^^^^^^^^^^^^^^^^^^^^^################',
      '##############################################################',
      '##############################################################',
    ],
  ],
}
