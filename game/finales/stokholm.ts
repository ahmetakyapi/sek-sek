import type { Prelude } from './types'

/**
 * Stadshuset, Mavi Salon: org boruları (yan yana `ûÛ` yüzler) sırayla nefes alır ve her sıranın dalgası bir yöne yürür. Üst sıranın
 * boruları 3 karo arayla: her boru bir öncekinden 1 sn sonra kapanır, dalga sağa gider. Alt sıra 5 karo arayla: dalga sola gider,
 * sağa yürüyeni yarı yolda bırakır. Kapının (`[`) plakası üst sıranın sonundaki balkondadır. Nazar boncuğu alt sıranın üstünde:
 * karşı kıyıdan sola, dalgayla birlikte gidilir; o yol başlangıca çıkar, kimse sıkışmaz.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Mavi Salon: Org boruları sırayla nefes alır; bir sıranın dalgası sağa, öbürününki sola yürür. Seninle aynı yöne yürüyen sırayı seç, kapının plakası onun sonundaki balkonda.'],
  hintsEn: ['The Blue Hall: The organ pipes breathe in turn; the wave of one row walks right, the other walks left. Choose the row that walks your way, and you will find the plate for the gate on the balcony at its end.'],
  npcs: [{ name: 'Orgcu Hedvig', look: 'ko1brJ', text: 'Bu salonun orgunda on binden fazla boru var, hepsi tek soluktan içer. Alttaki boruların üstünde duran mavi gözü merak ediyorsan önce karşıya geç; o sıra insanı ancak geri dönerken taşır.' }],
  npcsEn: [{ name: 'Hedvig the Organist', text: 'The organ in this hall has more than ten thousand pipes, and they all drink from one breath. If you are curious about the blue eye above the lower pipes, get across first; that row only carries people on their way back.' }],
  chunks: [
    [
      '                                   [        ',
      '                                   [        ',
      '                                   [        ',
      '                                   [        ',
      '                                   [        ',
      '                                   [        ',
      '                                   [        ',
      '                                   [        ',
      '                                   [        ',
      '                                   [        ',
      '                                   [        ',
      '                                   [        ',
      '                          _        [        ',
      '         ûÛ ûÛ ûÛ ûÛ ûÛ ####       [        ',
      '      ##                           [        ',
      '                                   [        ',
      '    ==                             [        ',
      '               !                   [        ',
      ' ==                                [        ',
      '   ?  n                       F    [   ^^   ',
      '########  ûÛ   ûÛ   ûÛ   ûÛ ################',
      '########                    ################',
      '########^^^^^^^^^^^^^^^^^^^^################',
      '############################################',
    ],
  ],
}
