import type { Prelude } from './types'

/**
 * Gül yağı imbiği: damıtımevinin tavanlı koridoru ve bakır kazan. Her plaka (vana) iki renk bloğu yer değiştirir
 * (`[` baştan katı, `]` baştan boş). Birinci vana birinci kapıyı açar ve gül suyu kanalının üstüne köprüyü kurar.
 * İkinci vana köprüyü söker, ikinci kapıyı açar ve kazana çıkan basamakları kurar. Kazanın tepesindeki üçüncü vana
 * kazanın lülesini (köprü) karşı soğutucuya uzatır; oradan inilir, arenaya yürünür.
 * Nazar boncuğu tavandaki soğutma borusu nişinin ağzında: havada asılı sabit borunun üstünden zıplayınca alınır.
 * Boruya yerden çıkılmaz; birinci vanadan sonra altında bir renk basamağı (`]`) belirir. İkinci vanaya basmadan
 * önce yukarı bakan alır (basan basamağı söker, ikinci basış geri kurar).
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Gül yağı imbiği: her vana iki rengi yer değiştirir, biri açılırken öbürü kapanır. Kapıya bak, sonra bas!'],
  hintsEn: ['The rose oil still: every valve swaps the two colours, one opens as the other closes. Look at the door, then step on it!'],
  npcs: [{ name: 'İmbikçi Sabriye Hanım', look: 'teyze', text: 'İmbikte gül suyu buhar olur, borularda soğur, yağ olur. İkinci vanaya basmadan bir de tavana bak.' }],
  npcsEn: [{ name: 'Sabriye Hanım of the Still', text: 'In the still, rosewater turns to steam, cools in the pipes and becomes oil. Before you step on the second valve, take a look at the ceiling.' }],
  chunks: [
    [
      '            ###################                                   ',
      '            ###################                                   ',
      '            ###################                                   ',
      '            ###################                                   ',
      '            ###################                                   ',
      '            ###################                                   ',
      '            ###################                                   ',
      '            ###################                                   ',
      '            ###################                                   ',
      '            ###################                                   ',
      '            ##############  ###                                   ',
      '            ##############  ###                                   ',
      '             [            !   ]                                   ',
      '             [                ]             _                     ',
      '             [                ]       #########]]]]]]####         ',
      '             [                ]       #########      ####         ',
      '             [            ##  ]    [[ #########      ####         ',
      '             [                ]       #########      ####         ',
      '             [         ]]     ] [[    #########      ####         ',
      ' ?  n    _   [         ]]   _ ] [[    #########      ####         ',
      '#################]]]]]]########################^^^^^^#######^^####',
      '#################^^^^^^###########################################',
      '##################################################################',
      '##################################################################',
    ],
  ],
}
