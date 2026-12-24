import type { Prelude } from './types'

/**
 * Rizal Parkı: gündüz ve gece. Kapı (`(`, tepeye dek) gündüz katıdır, yalnız gece açılır; fıskiye (`S`) ise yalnız gündüz yukarı taşır: gece taşı `)`
 * üstünü örter. Aynı gece taşı yukarıda köprüdür. Çözüm: gündüz fıskiyeyle balkona çık, oradaki feneri çevir, gecenin köprüsünden kapıya yürü.
 * Girişteki fener (zıplayınca değilen) gece düşeni gündüze döndürür: kimse sıkışmaz. Nazar boncuğu gece görünen taşların solunda, girişin üstündeki sahanlıkta.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Rizal Parkı: fenere değince gündüz ile gece yer değiştirir. Kapı gece açılır, fıskiye ise gündüz yolunu açar. Karşıya bakıp sırayı kur; vakti şaşırırsan bu tabelanın üstündeki fenere zıpla.'],
  hintsEn: ['Rizal Park: touching a lantern swaps day and night. The gate opens at night, but the fountain is only clear by day. Look across and work out the order; if you get the hour wrong, jump up to the lantern above this sign.'],
  npcs: [{ name: 'Park Bekçisi Luningning', look: 'ky4bgJ', text: 'Luzon Adası’nın yolları bu parktaki sıfır noktasından ölçülür. Akşam olunca yukarıdaki feneri ben yakarım. Yakınca herkes kapıya koşar; oysa mavi göz öbür yanda, tam başımızın üstünde bekler.' }],
  npcsEn: [{ name: 'Luningning the Park Keeper', text: 'The roads of Luzon island are measured from the zero marker in this park. In the evening I light the lantern up there. Everyone then runs for the gate, yet the blue eye waits the other way, right above our heads.' }],
  chunks: [
    [
      '  ##                                         ((         ',
      '  ##                                         ((         ',
      '  ##                                         ((         ',
      '  ##                                         ((         ',
      '  ##                                         ((         ',
      '  ##                                         ((         ',
      '  ##                                         ((         ',
      '  ##                                         ((         ',
      '  ##                                         ((         ',
      '  ##                                         ((         ',
      '  ##                                         ((         ',
      '  ## !            0                          ((    ^    ',
      '  #######  ))   ###### (((          ))   ###############',
      '                ######))))))))))))      ;###############',
      '                                        ;###############',
      '                                        ;###############',
      '     0                                  ;###############',
      '                                        ;###############',
      '                                        ;###############',
      '  ?  n                       S          ;###############',
      '#############   ==   ==   #######        ###############',
      '#############             #######        ###############',
      '#############^^^^^^^^^^^^^#######^^^^^^^^###############',
      '########################################################',
    ],
  ],
}
