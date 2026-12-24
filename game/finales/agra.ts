import type { Prelude } from './types'

/** Agra meydan yolu: TASLAK (level-designer dolduracak: şehre özgü tek bulmaca + saklı nazar boncuğu !). */
export const prelude: Prelude = {
  medal: 50,
  hints: ['TASLAK: meydan yolunun tabelası (Agra): bulmacanın kuralını tek cümlede söyle.'],
  hintsEn: ['TASLAK: the square road sign (Agra): state the puzzle\'s rule in one sentence.'],
  npcs: [{ name: 'Agra Meydancısı (TASLAK)', look: 'amca', text: 'TASLAK: Agra meydanını anlatır, nazar boncuğunun yerini üstü kapalı söyler.' }],
  npcsEn: [{ name: 'The Square Keeper of Agra (TASLAK)', text: 'TASLAK: describes the square of Agra and hints where the evil eye bead hides.' }],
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
