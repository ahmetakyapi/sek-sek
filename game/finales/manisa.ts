import type { Prelude } from './types'

/**
 * Sardes'teki Artemis Tapınağı: altın sütunlar (`[`) ayakta, gümüş sütunlar (`]`) soluk başlar; her plakaya (`_`) yeni
 * basış ikisini birden yer değiştirir. Bas (gümüş basamaklar belirir, dama çık), bas (altın köprü belirir, gümüş geride
 * erir), damdaki üçüncü plakanın üstünden atla (basarsan gümüş sütun kapıyı kapar; bir daha bas, açılır), indikten sonra
 * devrik tamburlar arasındaki dikenli yarığı atla, son plakaya bas (altın sütun erir). Yanlış basış hiçbir yeri kilitlemez.
 * Nazar boncuğu "yanlış" plakanın ardında: basınca gümüş sütunun dibinde iki gümüş basamak belirir, tepede sütun başı.
 */
export const prelude: Prelude = {
  medal: 45,
  hints: [
    'Artemis Tapınağı: plakaya her basışında altın ve gümüş sütunlar yer değiştirir. Hangisi ayakta kalsın, ileriye bakıp öyle bas!',
    'Altın köprüyü geçince dikkat: gümüş sütun kapıyı kapatmasın. Yanlış bastıysan bir daha bas.',
  ],
  hintsEn: [
    'The Temple of Artemis: every time you step on a plate, the gold and silver columns swap. Look ahead and decide which should stand before you press!',
    'Once you cross the gold bridge, take care: do not let the silver column shut the gate. If you pressed by mistake, press again.',
  ],
  npcs: [{ name: 'Tapınak Bekçisi Hilmi Efendi', look: 'ey2bwPg', text: 'Bu sütunlar iki bin yıla yakındır nöbet tutar; biri kalkınca öbürü yatar. Damdaki son plakaya herkes tuzak der. Bir kez bas, gümüş sütunun dibinden başına çık; orada bir göz sana bakıyor.' }],
  npcsEn: [{ name: 'Hilmi the Temple Keeper', text: 'These columns have stood guard for nearly two thousand years; when one rises, the other lies down. Everyone calls the last plate on the roof a trap. Press it once and climb from the foot of the silver column to its crown; an eye is watching you up there.' }],
  chunks: [
    [
      '                                      ]                  [    ',
      '                                      ]                  [    ',
      '                                      ]                  [    ',
      '                                      ]                  [    ',
      '                                      ]                  [    ',
      '                                      ]                  [    ',
      '                                      ]                  [    ',
      '                                      ]                  [    ',
      '                                      ]                  [    ',
      '                                      ]                  [    ',
      '                                      ]                  [    ',
      '                                    ! ]                  [    ',
      '                                   ]] ]                  [    ',
      '                                      ]                  [    ',
      '                    ? _        _ ]    ]                  [    ',
      '                 #########[[[##################          [    ',
      '              ]]                      #########          [    ',
      '              ]]                      #########          [    ',
      '           ]] ]]                      #########          [    ',
      ' ?  n   _  ]] ]]                      #########  F     _ [    ',
      '###################################################^^#########',
      '##############################################################',
      '##############################################################',
      '##############################################################',
    ],
  ],
}
