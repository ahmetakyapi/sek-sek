import type { Prelude } from './types'

/**
 * Prambanan'ın gölge oyunu (wayang kulit): sahnenin iki yüzü vardır (evren kapısı `0`; `(` perdenin önünde, `)` gölge yüzünde katı).
 * Kandilin ışığını alıcıya çeviren ayna sahnenin ortasındaki sütundadır: ona yalnız gölge yüzünden varılır, karşıya yalnız ön yüzden geçilir.
 * Aynaya basmadan üstünden geçen perdeyi kapalı bulur, geri döner. Nazar boncuğu bacanın dibindeki duvarın içinde: o taşlar yalnız önden taştır.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Prambanan Gölge Oyunu: Işıklı küre seni perdenin öbür yüzüne geçirir; bazı taşlar yalnız önde, bazıları yalnız gölgede sağlamdır. Aynaya bas, kandilin ışığı döner. Işık alıcıya varınca perde açılır.'],
  hintsEn: ['The Shadow Play of Prambanan: The glowing globe takes you to the other side of the screen; some stones are solid only in front, others only in the shadow. Land on the mirror and it turns the lamplight. When the light reaches the receiver the curtain opens.'],
  npcs: [{ name: 'Dalang Sukirno', look: 'eo4tsPm', text: 'Prambanan’ın taş kuleleri yaklaşık 1100 yaşında. Ben perdenin ardında oturur, kuklaları tek başıma oynatırım. Seyirci gölgeyi görür, ben rengi; masal aynıdır, yalnız yüzü değişir. Son bacanın yanında bir küre daha var. Acelesi olan üstünden atlar, meraklısı dokunur ve duvarın her zaman duvar olmadığını görür.' }],
  npcsEn: [{ name: 'Sukirno the Dalang', text: 'Prambanan’s stone towers are about 1,100 years old. I sit behind the screen and move the puppets on my own. The audience sees the shadow, I see the colours; the tale is the same, only the side changes. By the last shaft there is one more globe. The hurried leap over it, the curious touch it and find that a wall is not always a wall.' }],
  chunks: [
    [
      '                                    Ä        ###                  ',
      '                                    Ä        ###                  ',
      '                                    Ä        ###                  ',
      '                                    Ä        ###                  ',
      '                                    Ä        ###                  ',
      '                                    Ä        ###                  ',
      '                                    Ä        ###                  ',
      '      Ş               Ñ             Ä        ###                  ',
      '                                    Ä        ###                  ',
      '                                    Ä        ###                  ',
      '                                    Ä        ###                  ',
      '                                    Ä        ###   #######        ',
      '                                    Ä        ###   #######        ',
      '                                    Ä        ###)))#######        ',
      '                                    Ä        ###   #######        ',
      '                                    Ä        ###   ##########     ',
      '                                    Ä              ##########     ',
      '                                    Ä              ##########     ',
      '                        0           Ä              (%  ######     ',
      ' ?  n    0                          Ä  F  0        (% !######     ',
      '############   )))))  ñ   (((   Ü#################################',
      '############          #         ##################################',
      '############^^^^^^^^^^#^^^^^^^^^##################################',
      '##################################################################',
    ],
  ],
}
