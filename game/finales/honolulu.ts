import type { Prelude } from './types'

/**
 * Waikiki'nin sörf seti: üç küçük dalga, biri büyük. Üç gelgit havuzu basamak basamak yükselir (her havuzun suyu bir öncekinin
 * kıyı kayasıyla aynı hizada, kaya suyun 2 karo üstünde): su yükselince yüz, kayaya çık, deniz kestanesini atla, sonraki havuzun
 * yükselmesini bekle. Üçüncü havuzun kayasında kırık basamaklar bir bakış terasına çıkar: nazar boncuğu orada. Son olarak büyük
 * dalga: yürüyen bant seni dikenli yarığın üstünden taşır (banttan atlayış uzar).
 */
export const prelude: Prelude = {
  medal: 55,
  hints: ['Sörf seti: köpük yanıp sönünce hazırlan, su yükselince yüzüp kayaya çık. Büyük dalgada bandın üstünde dur, ucundan zıpla.'],
  hintsEn: ['The surf set: get ready when the foam blinks, then swim up onto the rock. On the big wave ride the belt and jump from its end.'],
  npcs: [{ name: 'Sörfçü Nalu Dede', look: 'ey5bwQw', text: 'Dalga takım takım gelir: üç küçük, bir büyük. Küçüklerde acele etme: su yükselince yüz, kayaya çık, sonrakini bekle. Üçüncü kayada kırık basamaklar var, tepesinde bir göz parlıyor; basamak çatlak, durma. Büyük dalga seni taşır, ucundan zıpla.' }],
  npcsEn: [{ name: 'Nalu the Old Surfer', text: 'Waves come in sets: three small, one big. Do not rush the small ones: when the water rises, swim, climb the rock and wait for the next. On the third rock there are cracked steps and an eye glints at the top; the steps are cracked, so do not stop. The big wave carries you, so jump from its end.' }],
  chunks: [
    [
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                   !                    ',
      '                                                  ###                   ',
      '                                                                        ',
      '                                                X                       ',
      '                                                                        ',
      '                                              X                         ',
      '                                                                        ',
      '                                            X                           ',
      '                                                                        ',
      '                                      #    #######777777777    ######## ',
      '                                F^    #    ################    ######## ',
      '                               ####AAA#AAAA################    ######## ',
      '                    ^          ####AAA#AAAA################    ######## ',
      '                  ####AAAAAAAAA####AAA#AAAA################    ######## ',
      ' ?   n            ####AAAAAAAAA############################    ######## ',
      '##########AAAAAAAA####AAAAAAAAA############################    #########',
      '##########AAAAAAAA#########################################    #########',
      '##########AAAAAAAA#########################################^^^^#########',
      '########################################################################',
    ],
  ],
}
