import type { Prelude } from './types'

/**
 * Metro aktarması (Halk Meydanı İstasyonu): üç ışınlanma kapısı çifti; kapının önünde koşarak gir, hız korunur.
 *  1. Sol perondaki 1. hat çukurun ortasındaki adaya çıkarır (adada iki diken, 2. hatta koşarak aktar).
 *  2. Adadaki 2. hat karşı perona indirir. 3. hat (sol peronda) yüksekteki gizli durağa, nazar boncuğuna çıkarır; geri dönüşü aynı kapıdır.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Şanghay metrosunun aktarma durağı: kapıya yaklaş, ışınlan. 1. hat çukurun ortasındaki adaya gider, 2. hat karşı perona. 3. hat ise yüksekteki küçük durağa çıkar: oraya bakmadan geçme.'],
  hintsEn: ['The Shanghai metro interchange: step into a gate to ride. Line 1 goes to the island in the middle of the pit, line 2 to the far platform. Line 3 leads to a little stop up high: do not walk past without looking.'],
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
