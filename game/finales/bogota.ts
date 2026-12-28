import type { Prelude } from './types'

/**
 * Bogotá meydan yolu: Guatavita'nın salı. Ağır, hafif, yine ağır: sal yalnız altın taşıyanı karşıya geçirir (gölün sisi boş yolcuyu saldan kaldırır),
 * kâse yükü alır, ikinci altına ancak boş çıkılır. Nazar boncuğu sis sütununun solundaki oyukta.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Altın Sal: Gölün ortasındaki sis boş yolcuyu saldan kaldırır, altın taşıyana dokunmaz. Kapı iki, altın iki.'],
  hintsEn: ['The Golden Raft: Mist over the lake lifts anyone empty-handed off the raft, but not a traveller with gold. Two gates, two pieces of gold.'],
  npcs: [{ name: 'Göl Rehberi Leonor', look: 'ky3hwF', text: 'Muiskalar için altın para değil, göle sunulan bir teşekkürdü. O yüzden burada kimse altın toplamaz, yerine koyar. Kâseden sonra sis seni yukarı taşır; herkes sağdaki parıltıya bakar. Solda, taşın içinde daha küçük bir parıltı var.' }],
  npcsEn: [{ name: 'Leonor the Lake Guide', text: 'To the Muisca, gold was not money but a thank-you offered to the lake. So nobody collects it here; we put it back. After the bowl the mist will carry you up, and everyone looks at the gleam on the right. There is a smaller one on the left, inside the rock.' }],
  chunks: [
    [
      '                                   #####              ####',
      '                                   #####              ####',
      '                                   #####              ####',
      '                                   #####              ####',
      '                                   #####              ####',
      '                                   #####              ####',
      '                                   #####              ####',
      '                                   #     VVV          ####',
      '                                   #!    VVV   ġ      ####',
      '                                   ##### VVV######    ####',
      '                                   ##### VVV######    ####',
      '                                   ##### {{{          ####',
      '                                   ##### VVV          ####',
      '                   VVV             ##### VVV          ####',
      '                   VVV             ##### VVV          ####',
      '                   VVV             ##### VVV          ####',
      '                   VVV             ##### VVV          ####',
      '                   VVV             Ņ#### VVV          Ņ###',
      '                   VVV             Ņ     VVV          Ņ   ',
      ' ?  n  ġ           VVV   ##     ņ  Ņ  Ġ  VVV       ņ  Ņ Ġ ',
      '##########---~~~~~~~~~~~~~~~~~############################',
      '##########~~~~~~~~~~~~~~~~~~~~############################',
      '##########################################################',
      '##########################################################',
    ],
  ],
}
