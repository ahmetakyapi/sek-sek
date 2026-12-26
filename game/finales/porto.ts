import type { Prelude } from './types'

/**
 * São João Gecesi (Ribeira): balonlar gibi yükselen üç termal.
 *  1. Dikenli uzun çukurun önünde ilk termal: tepesinde yana atla, sahanlığa konarsın (yalnız termallerle geçilir).
 *  2. Sahanlıktan ikinci termal seni yüksek sahanlığa çıkarır; dikenleri atla ve yere in.
 *  3. Sağdaki üçüncü termalin tepesindeki sahanlıkta nazar boncuğu saklı.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['São João Gecesi: termalin içine gir, tepesinde yana atla; ikincisi seni yüksek sahanlığa çıkarır. Nazar boncuğu sağdaki termalin tepesinde.'],
  hintsEn: ['São João Night: step into the thermal and jump sideways at the top; the second lifts you to the high ledge. The evil eye bead is atop the right one.'],
  npcs: [{ name: 'Balon Ustası Fernão', look: 'eo2kkE', text: 'Haziranın yirmi üçünde Ribeira’da gökyüzüne kâğıt balonlar bırakırız; içlerindeki sıcak hava onları yukarı taşır. Termaller de öyle: girince yükselirsin, tepede yana atlarsın. İçlerinden biri, yalnız aşağıdan yürüyenlerin gözünden kaçar.' }],
  npcsEn: [{ name: 'Fernão the Balloon Maker', text: 'On the twenty-third of June we release paper balloons over Ribeira; the warm air inside carries them up. Thermals work the same way: you rise once you step in and jump sideways at the top. One of them stays hidden from those who only walk below.' }],
  chunks: [
    [
      '                                                  ',
      '                                                  ',
      '                                                  ',
      '                      VVV                         ',
      '                      VVV     ^^                  ',
      '                      VVV   ######                ',
      '                      VVV                         ',
      '                      VVV                         ',
      '                      VVV             VVV         ',
      '            VVV       VVV             VVV  !      ',
      '            VVV       VVV             VVV####     ',
      '            VVV####  #####            VVV         ',
      '            VVV                       VVV         ',
      '            VVV                       VVV         ',
      '            VVV                       VVV         ',
      '            VVV                       VVV         ',
      '            VVV                       VVV         ',
      '            VVV                       VVV         ',
      '            VVV                       VVV         ',
      '  ?  n      VVV                       VVV       ^^',
      '################                   ###############',
      '################                   ###############',
      '################^^^^^^^^^^^^^^^^^^^###############',
      '##################################################',
    ],
  ],
}
