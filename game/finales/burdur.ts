import type { Prelude } from './types'

/**
 * Sagalassos, Antoninler Çeşmesi: çeşmenin üç plakası (vana) iki renk taşını yer değiştirir (`[` baştan katı, `]` baştan boş).
 * Birinci plaka çeşmenin kanal kapağını (`[`) açar, kuru kanalın üstüne köprü taşlarını (`]`) dizer ve kapağın ardında bir
 * basamakla sahanlık kurar. İkinci plaka köprüyü söker, ikinci kapağı (`]`) açar, havuza çıkan basamakları (`[`) kurar.
 * Havuzdan inince üçüncü plaka ikinci kanalın köprüsünü kurar. Kapan yok: her plakanın iki yanında geri dönüş var.
 * Nazar boncuğu birinci kanalın üstünde, sütunların altında: ikinci plakaya basmadan beliren sahanlığa çıkıp zıplayan alır
 * (basan sahanlığı söker; plakaya bir daha basan geri kurar).
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Antoninler Çeşmesi: her plaka iki rengi yer değiştirir, biri belirirken öbürü kaybolur. Önce bak, sonra bas!'],
  hintsEn: ['The Antonine Fountain: every plate swaps the two colours, one appears as the other vanishes. Look first, then step!'],
  npcs: [
    {
      name: 'Arkeolog Mukaddes Hanım',
      look: 'teyze',
      text: 'Bu çeşmeyi taş taş yerine koyduk, suyu iki bin yıl sonra yeniden aktı. Kanallar sırayla açılır. İkinci plakaya koşmadan önce kanalın üstüne bir bak: sütunların altında bir göz parlıyor.',
    },
  ],
  npcsEn: [
    {
      name: 'Mukaddes Hanım the Archaeologist',
      text: 'We set this fountain back stone by stone, and after two thousand years its water flows again. The channels open one by one. Before you rush to the second plate, look above the channel: an eye is shining under the columns.',
    },
  ],
  chunks: [
    [
      '            #####################################               ',
      '            #####################################               ',
      '            #####################################               ',
      '            #####################################               ',
      '            #####################################               ',
      '            #####################################               ',
      '            #####################################               ',
      '            #####################################               ',
      '            #####################################               ',
      '            #####################################               ',
      '            #####################################               ',
      '            #####################################               ',
      '             [             ]                                    ',
      '             [             ]                                    ',
      '             [      !      ]                                    ',
      '             [             ]                                    ',
      '             [             ]       ##########                   ',
      '             [      ]]     ]     [[##########                   ',
      '             [             ]   [[[[##########                   ',
      ' ?  n   _    [         ] _ ]  [[[[[##########   _               ',
      '#################]]]]]#############################]]]]]########',
      '#################^^^^^#############################^^^^^########',
      '################################################################',
      '################################################################',
    ],
  ],
}
