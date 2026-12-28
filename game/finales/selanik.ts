import type { Prelude } from './types'

/**
 * Selanik meydan yolu: Liman İskelesi. Rüzgâr gülleri vinçlerin arasında, havada asılı: güle uçarken değen, rüzgârı uçarken çevirir.
 * Sağa (1. gül), geri sola (2.), meltemle adaya (3.), son kez sağa yardım (4.). Nazar boncuğu vinç kulesinin dibindeki karanlık ağızda.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Liman İskelesi: Güller havada asılı. Önce güle dokun, rüzgâr dönsün; şemsiyeni ondan sonra aç.'],
  hintsEn: ['The Harbour Pier: The vanes hang in the air. Touch the vane first and let the wind turn; open your umbrella after that.'],
  npcs: [{ name: 'Vinç Ustası Lefteris', look: 'eo3fsAt', text: 'Bu iskelede yükü önce vinç, sonra rüzgâr taşır. Eski gümrüğün memuru her sandığı iki kez sayardı. Geri döndüğünde vinç kulesinin dibine bak; o da oraya bir şey saklamış, sayıma yazmamış.' }],
  npcsEn: [{ name: 'Lefteris the Crane Master', text: 'On this pier the crane carries the load first, and then the wind does. The clerk at the old customs house used to count every crate twice. When you come back this way, look at the foot of the crane tower; the clerk hid something there and left it out of the count.' }],
  chunks: [
    [
      '    ##                                                       ##  ',
      '    ##                                                       ##  ',
      '    ##            ŵ                                          ##  ',
      '    ##       ū                                               ##  ',
      '    ##   #######                                             ##  ',
      '    ##   #######^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^        ##  ',
      '    ##   #################################################   ##  ',
      '    ##   ####                                                ##  ',
      '    ##   ####                                                ##  ',
      '    ##   ####                                                ##  ',
      '    ##   ####                                     ŵ          ##  ',
      '    ##   ####                                         F ū    ##  ',
      '    ##   ####                                        ##########  ',
      '    ##   ####                                        ##########  ',
      '    ##   ####     ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^##########  ',
      '    ##   ####     #############################################  ',
      '    ##   ####                                                    ',
      '    ##   ####                                                    ',
      '         #! %                                                    ',
      ' ?n      #  %  ū  ŵ      ū ŵ                                     ',
      '####################    #####^^^^^^^^^^^^^^^^^^^^^^^^^^##########',
      '####################~~~~#########################################',
      '####################~~~~#########################################',
      '####################~~~~#########################################',
    ],
  ],
}
