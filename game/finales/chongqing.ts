import type { Prelude } from './types'

/**
 * Dazu kaya oymaları: taşa oyulmuş yaşam çarkı döner, tepsileri taşır. İlk çark öğretir: durduğu anda binilir, tepeden ya da
 * sağdan inilir. İkinci odada çarkları taş bir duvar ayırır:
 * üçte inen yolcu duvara çarpar, on ikide inen üstteki galeriden ikinci çarkın tepsisine geçer. Bulmaca: hangi çarktan saat kaçta inilir.
 * Nazar boncuğu ilk çarkın tepesindeki çıkmaz galeride: karşıya acele eden görmez.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: [
    'Dazu Kaya Oymaları: Taş çark her çeyrek turda bir durur. Tepsi kıyıya gelince üstüne yürü, kıpırdamadan bekle; karşıya varınca in.',
    'İki Çark: Kıyıdan binen yolcu her çeyrekte bir kez durur: dokuz, on iki, üç. Karşına bak: arada duvar varsa üçte inilmez, on ikide in. Son çarkta acele etme, kapı aşağıda.',
  ],
  hintsEn: [
    'The Dazu Carvings: The stone wheel stops at every quarter turn. When a tray reaches the edge, walk onto it, keep still and step off on the far side.',
    'Two Wheels: From the edge a rider stops at nine, at twelve and at three. Look ahead: where a wall stands in the way you can’t get off at three, so step off at twelve. On the last wheel take your time, the way out is below.',
  ],
  npcs: [{ name: 'Taş Onarımcısı Yufen', look: 'ko3fsE', text: 'Bu kayalarda elli bini aşkın heykel var, en eskileri bin yıldan yaşlı. Taşçılar yaşam çarkını da oymuş: herkes biner, kimse hep tepede kalmaz. İlk çarkın tepesinde bir galeri var, sonu kapalı diye kimse uğramaz; orada mavi bir göz bekler.' }],
  npcsEn: [{ name: 'Yufen the Stone Restorer', text: 'There are more than fifty thousand figures in these cliffs, and the oldest are over a thousand years old. The masons carved the wheel of life as well: everyone gets on, and nobody stays at the top. At the top of the first wheel there is a gallery nobody visits, because it leads nowhere; a blue eye is waiting there.' }],
  chunks: [
    [
      '                       ##                           ##     ',
      '                       ##                           ##     ',
      '                       ##                           ##     ',
      '                       ##                           ##     ',
      '                       ##                           ##     ',
      '                       ##                           ##     ',
      '                       ##                           ##     ',
      '                       ##                           ##     ',
      '                       ##                           ##     ',
      '                      !##                           ##     ',
      '                   ######           #########       ##     ',
      '                                        ##                 ',
      '                                        ##                 ',
      '                                        ##                 ',
      '                                        ##                 ',
      '                 çç       F ?     çç    ##    çç           ',
      '         ####          #######          ##          #######',
      '         ####          #######          ##          #######',
      '       ######          #######          ##          #######',
      ' ? n   ######          #######          ##          #######',
      '#############          #######          ##          #######',
      '#############          #######          ##          #######',
      '#############^^^^^^^^^^#######^^^^^^^^^^##^^^^^^^^^^#######',
      '###########################################################',
    ],
  ],
}
