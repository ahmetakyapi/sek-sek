import type { Prelude } from './types'

/**
 * Zytglogge'nin içi: ritim taşları izafiyetle sıraya biner. Taş ancak yolcu kıpırdayınca söner, her zıplayış saatten pay alır; komşu
 * taşlar ters vuruşta olduğundan geçiş, taş yanıp sönerken yapılır (yerinde zıplayarak vuruş sayılır). Ardından kadranın çarkı: durunca tepsi de
 * durur. Nazar boncuğu üçüncü taştan geriye, yukarıya bakanın gördüğü taşın üstünde.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Zytglogge’nin İçi: Dolu taş taşır, sönünce karşıdaki dolar. Yanıp sönene dek yerinde zıpla, yanıp sönerken karşıya atla. Durursan saat de durur.'],
  hintsEn: ['Inside the Zytglogge: A solid stone carries you, and when it fades the next one fills. Hop on the spot until it blinks, then leap across while it is blinking. Stand still and the clock stands still too.'],
  npcs: [{ name: 'Saat Kurucusu Hansruedi', look: 'zanaatkar', text: 'Bu saati her gün elle kurarız. Saat başına az kala önce soytarı çanlarını sallar, sonra ayılar geçer; soytarı hep erkencidir. Çıkarken üçüncü taşta soluklan ve geldiğin yere, yukarı bak: mavi bir göz seni sayıyor.' }],
  npcsEn: [{ name: 'Hansruedi the Clock Winder', text: 'We wind this clock by hand every day. Shortly before the hour the jester shakes his bells, then the bears march past; the jester is always early. On your way up, catch your breath on the third stone and look back, up the way you came: a blue eye is counting you.' }],
  chunks: [
    [
      '                                                            ',
      '                                                            ',
      '                                                            ',
      '                                                            ',
      '                                                            ',
      '                                                  ī         ',
      '                                             #######        ',
      '                                                 ###        ',
      '                                                 ###        ',
      '                                                 ###        ',
      '                                                 ###        ',
      '                                 ī F ī     çç    ###        ',
      '                   !             ######          ###        ',
      '                   }}            ######          ###        ',
      '                             }}  ######          ###        ',
      '                        {{       ######          ###        ',
      '                                 ######          ###        ',
      '                   }}            ######          ###        ',
      '              {{                 ######          ###        ',
      '   ? n   ī                       ######          ###        ',
      '###########                      ######^^^^^^^^^^###########',
      '###########                      ###########################',
      '###########^^^^^^^^^^^^^^^^^^^^^^###########################',
      '############################################################',
    ],
  ],
}
