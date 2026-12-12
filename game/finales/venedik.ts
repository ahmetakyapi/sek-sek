import type { Prelude } from './types'

/**
 * Murano'nun cam atölyesi (fornace): tavan göğe dek katı. Ana yolun gelgitinden farkı: bantların yönünü ve fırınların sıcak
 * havasını (V) okumak.
 *  1. Sağa akan bant (7) seni ilk fırına taşır; fırının ağzı kızgın (diken) ama sıcak havası seni yukarı kaldırır, tepede sağa
 *     atla, rafa in.
 *  2. Rafta sola akan bant (8): ya ona karşı yavaş yürü ya zıplayarak geç. İkinci fırının sıcak havası tavana dek çıkar;
 *     sağa kayıp karşı rafa in (bayrak), sağa akan bant seni raftan aşağı atar.
 *  3. Yerde sola akan kısa bant ve iki karoluk kızgın fırın ağzı: banttan zıplayıp aş.
 * Nazar boncuğu ikinci fırının havasının en tepesinde, soldaki dar rafta: rafa yalnız sıcak havada tavana dek kalan çıkar
 * (Cam Ustası Zorzi: "en sıcak fırının havasında tavana dek kal, tepede sola bak").
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Murano’nun cam atölyesi: bant seni taşır, fırının sıcak havası yukarı kaldırır; tepede yana atla. Sana karşı akan bantta yavaş yürürsün, zıplayarak geç.'],
  hintsEn: ['The glassworks of Murano: the belt carries you and the furnace’s hot air lifts you up; jump sideways at the top. On a belt running against you, you walk slowly, so jump across.'],
  npcs: [{ name: 'Cam Ustası Zorzi', look: 'zanaatkar', text: 'Murano’da camı fırının ağzında üfleriz; fırının sıcak havası tavana dek yükselir, bantlar da camı fırından fırına taşır. En sıcak fırının havasında tavana dek kal, tepede sola bak: dar rafta mavi bir göz parlar.' }],
  npcsEn: [{ name: 'Zorzi the Glassblower', text: 'On Murano we blow glass at the mouth of the furnace; the furnace’s hot air rises all the way to the ceiling, and the belts carry the glass from furnace to furnace. Stay in the hottest furnace’s air right up to the ceiling and look left at the top: a blue eye glints on the narrow shelf.' }],
  chunks: [
    [
      '        #################################################       ',
      '        #################################################       ',
      '        #################################################       ',
      '        #################################################       ',
      '        #################################################       ',
      '                                                                ',
      '                           VVV                                  ',
      '                         ! VVV                                  ',
      '                       ####VVV                                  ',
      '                           VVV                                  ',
      '                           VVV                                  ',
      '                VVV        VVV                                  ',
      '                VVV        VVV      F                           ',
      '                VVV##888888VVV777777##                          ',
      '                VVV########VVV########                          ',
      '                VVV########VVV########                          ',
      '                VVV########VVV########                          ',
      '                VVV########VVV########                          ',
      '                VVV########VVV########                          ',
      ' ?  n           VVV########VVV########                          ',
      '########77777777^^^########^^^###########888888^^###############',
      '################################################################',
      '################################################################',
      '################################################################',
    ],
  ],
}

