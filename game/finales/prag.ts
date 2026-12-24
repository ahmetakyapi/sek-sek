import type { Prelude } from './types'

/**
 * Orloj'un içi: Eski Belediye'nin astronomik saatinin çark odası. Çark dişleri ritim taşıdır (`{` `}`): tik-tak, 1,6 sn'de bir
 * biri belirir, öbürü çekilir; çekilmeden önce yanıp söner.
 *  1. Güvenli çukur: iki diş, sağ kıyı bir kademe yüksek (düşen soldan çıkar, yeniden dener). Dişten dişe geçmeyi öğretir.
 *  2. Bayrak, sonra dikenli kuyunun üstünde üç diş (tik, tak, tik): yanıp sönen dişten öbürü belirirken atla.
 *     Nazar boncuğu son dişle karşı kıyı arasında, Havariler penceresinin (asılı taş) altında: son dişten karşıya yüksek zıpla.
 * Kuyudan sonra düz yol, arena.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Orloj’un çark odası: dişler tik-tak sırayla belirir. Yanıp sönen dişten, öbürü belirirken atla; erken atlayan boşluğa düşer.'],
  hintsEn: ['The Orloj’s gear room: the teeth appear in turn, tick-tock. Jump from the blinking tooth just as the other appears; jump too early and you fall.'],
  npcs: [{ name: 'Saatçi Bohumil', look: 'ey1ogBy', text: 'Bu saat altı yüz yıl önce kuruldu, çarkları hâlâ dönüyor; her saat başı Havariler pencereden geçer, iskelet çanı çeker. Son dişten karşıya geçerken alçak sekme, pencereye doğru tam zıpla: eskiler onun altına uğur bırakmış.' }],
  npcsEn: [{ name: 'Bohumil the Clockmaker', text: 'This clock was built six hundred years ago, and its wheels still turn; every hour the Apostles pass the window and the skeleton rings the bell. When you leap from the last tooth to the far side, do not hop low; jump high toward the window: the old folk left a charm beneath it for luck.' }],
  chunks: [
    [
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                           ###                    ',
      '                                           ###                    ',
      '                                                                  ',
      '                                            !                     ',
      '                                                                  ',
      '                                                                  ',
      '                          F                                       ',
      ' ?  n       {{{  }}}  #######  {{{  }}}  {{{  ###########         ',
      '##########            #######                 ####################',
      '##########            #######^^^^^^^^^^^^^^^^^####################',
      '##################################################################',
      '##################################################################',
    ],
  ],
}
