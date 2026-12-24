import type { Prelude } from './types'

/**
 * Güvercin Meydanı (Plaza Independencia): güvercinler halka halka havalanır. Kanat halkasına girince havada bir kez daha zıplarsın.
 *  1. Dikenli çukurun üstünde üç halka merdiven gibi yükselir; sonuncudan kuledeki pencereye çıkılır (duvar göğe kadar kapalı, geçit yalnız pencere).
 *  2. Pencerenin ardında basamaklı iniş meydana varır.
 *  Nazar boncuğu: ortadaki halkadan sola ayrılan dördüncü halkanın üstünde, solda yüksek bir rafın yanında; alınca sol kıyıya inilir.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Güvercin Meydanı: kanat halkasına girince havada bir kez daha zıplarsın. Halkadan halkaya yüksel, sonuncudan pencereye geç. Çukurun dibinde diken var.'],
  hintsEn: ['Pigeon Square: step into a wing ring and you get one more jump in the air. Climb from ring to ring, then enter the window from the last one. There are spikes at the bottom of the pit.'],
  npcs: [{ name: 'Güvercinci Ulises', look: 'eo3kcN', text: 'Plaza Independencia’da güvercinler sabah ekmeğine gelir; havalanınca halka halka yükselirler. Sen de öyle yap: halkaya gir, havada bir kez daha zıpla. Ortadaki halkanın solunda bir halka daha var; ötesinde bir parıltı gördüm.' }],
  npcsEn: [{ name: 'Ulises the Pigeon Keeper', text: 'In Plaza Independencia the pigeons come for the morning bread, and when they take off they rise ring by ring. Do the same: enter a ring and jump once more in the air. There is one more ring to the left of the middle one; I saw a glimmer beyond it.' }],
  chunks: [
    [
      '                     ###                            ',
      '                     ###                            ',
      '                     ###                            ',
      '                     ###                            ',
      '                     ###                            ',
      '                     ###                            ',
      '                                                    ',
      '                                                    ',
      '             !           F  ^                       ',
      '           ===       ##########                     ',
      '                     ##########                     ',
      '             9    9  ##########                     ',
      '                     ##########   ^^                ',
      '                     ################               ',
      '                9    ################               ',
      '                     ################               ',
      '                     ################   ^           ',
      '              9      ######################         ',
      '                     ######################         ',
      ' ?  n      F         ######################   ^^    ',
      '#############        ###############################',
      '#############        ###############################',
      '#############^^^^^^^^###############################',
      '####################################################',
    ],
  ],
}
