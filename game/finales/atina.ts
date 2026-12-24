import type { Prelude } from './types'

/**
 * Akropolis: Parthenon ve Erechtheion. Plakaya (`_`) her yeni basış dikili taşlarla (`[`) soluk taşları (`]`) yer değiştirir.
 *  1. Propylaia: plakaya bas, tam boy kapı (`[`) solar, Parthenon'un stilobatına soluk basamaklar (`]`) dikilir (öğretir).
 *  2. Parthenon'un kırık döşemesi: dikenli yarığın ilk yarısında soluk köprü (`]`) ayakta, ortadaki tamburda plaka; basınca
 *     ikinci yarının köprüsü (`[`) dikilir, ilki solar (sınar). Tamburda yeniden zıplayan geri dönüş köprüsünü kurar.
 *  3. Erechtheion: bayrak, plaka (kapıyı açar; aynı anda Karyatid sahanlığına `]` basamaklar çıkar: nazar boncuğu orada),
 *     tam boy `[` kapı, plaka, tam boy `]` kapı. Yanlış basış hiçbir yeri kilitlemez: her bölmede bir plaka var.
 */
export const prelude: Prelude = {
  medal: 45,
  hints: ['Akropolis: plakaya her basışında dikili taşlar solar, soluk taşlar dikilir. Önündeki yola bakıp öyle bas; yanlış bastıysan in, bir daha bas.'],
  hintsEn: ['The Acropolis: every time you step on a plate, the standing stones fade and the faded ones rise. Look at the road ahead before you press; if you got it wrong, step off and press again.'],
  npcs: [{ name: 'Karyatid Bekçisi Dimitra', look: 'ko3bsH', text: 'Erechtheion’un kızları yaklaşık yirmi beş asırdır taş çatıyı başlarında taşır. Bayraktan sonraki taş kapıyı açarken onların merdivenini de kurar; koşup geçme, bir an başını kaldır.' }],
  npcsEn: [{ name: 'Dimitra the Caryatid Keeper', text: 'The maidens of the Erechtheion have carried their porch roof on their heads for about twenty-five centuries. The stone past the flag opens the gate and builds their stair at the same time; do not rush through, lift your head for a moment.' }],
  chunks: [
    [
      '           [                                              [     ]       ',
      '           [                                              [     ]       ',
      '           [                                              [     ]       ',
      '           [                                              [     ]       ',
      '           [                                              [     ]       ',
      '           [                                              [     ]       ',
      '           [                                              [     ]       ',
      '           [                                              [     ]       ',
      '           [                                              [     ]       ',
      '           [                                              [     ]       ',
      '           [                                              [     ]       ',
      '           [                                              [     ]       ',
      '           [                                          !   [     ]       ',
      '           [                                        ####  [     ]       ',
      '           [                  _                    ]      [     ]       ',
      '           [      ########]]]]##[[[[######                [     ]       ',
      '           [    ]]########    ##    ######       ]]       [     ]       ',
      '           [    ]]########    ##    ######                [     ]       ',
      '           [  ]]]]########    ##    ######     ]]         [     ]       ',
      ' ?  n   _  [  ]]]]########    ##    ###### F  _]]         [  _  ]       ',
      '##########################    ##    ####################################',
      '##########################^^^^##^^^^####################################',
      '########################################################################',
      '########################################################################',
    ],
  ],
}
