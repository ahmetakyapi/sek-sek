import type { Prelude } from './types'

/** Karlovy Vary meydan yolu: TASLAK (level-designer dolduracak: şehre özgü tek bulmaca + saklı nazar boncuğu !). */
export const prelude: Prelude = {
  medal: 50,
  hints: ['TASLAK: meydan yolunun tabelası (Karlovy Vary): bulmacanın kuralını tek cümlede söyle.'],
  hintsEn: ['TASLAK: the square road sign (Karlovy Vary): state the puzzle\'s rule in one sentence.'],
  npcs: [{ name: 'Karlovy Vary Meydancısı (TASLAK)', look: 'amca', text: 'TASLAK: Karlovy Vary meydanını anlatır, nazar boncuğunun yerini üstü kapalı söyler.' }],
  npcsEn: [{ name: 'The Square Keeper of Karlovy Vary (TASLAK)', text: 'TASLAK: describes the square of Karlovy Vary and hints where the evil eye bead hides.' }],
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
      '                                                            ',
      '                                                            ',
      '                                                            ',
      '                                                            ',
      '                                                            ',
      '                                                            ',
      ' ?  n                         !                             ',
      '############################################################',
      '############################################################',
      '############################################################',
      '############################################################',
    ],
  ],
}
