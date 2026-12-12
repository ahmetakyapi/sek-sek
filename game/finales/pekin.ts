import type { Prelude } from './types'

/** Pekin meydan yolu: TASLAK (level-designer dolduracak: şehre özgü tek bulmaca + saklı nazar boncuğu !). */
export const prelude: Prelude = {
  medal: 50,
  hints: ['TASLAK: meydan yolunun tabelası (Pekin): bulmacanın kuralını tek cümlede söyle.'],
  hintsEn: ['TASLAK: the square road sign (Pekin): state the puzzle\'s rule in one sentence.'],
  npcs: [{ name: 'Pekin Meydancısı (TASLAK)', look: 'amca', text: 'TASLAK: Pekin meydanını anlatır, nazar boncuğunun yerini üstü kapalı söyler.' }],
  npcsEn: [{ name: 'The Square Keeper of Pekin (TASLAK)', text: 'TASLAK: describes the square of Pekin and hints where the evil eye bead hides.' }],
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
