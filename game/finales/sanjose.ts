import type { Prelude } from './types'

/**
 * San José meydan yolu: bulut ormanı. Tek kural, dört karar: halka seni durduğun yerin karşısına atar. Çıkış sağdadır ama düz gidilmez:
 * ilk daldan çıkmak için ikinci halkanın SAĞINA geçip sola savrulursun; üst dalda üçüncü halkanın SOLUNA geçince sağa, tepeye uçarsın.
 * Yanlış yan ormanın yumuşak zeminine düşürür, yol başından yürünür. Sonra bayrak ve durmadan akan son hat: halka, çatlak dal, halka, gövdedeki kovuk.
 * Nazar boncuğu üçüncü halkanın "yanlış" yanında: sağında durup çekilen, soldaki içi boş incirin kovuğuna savrulur.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Bulut Ormanı: Çıkış sağda, ama yol bir kez sola döner. İp seni durduğun yerin karşısına atar: dash atmadan önce halkanın hangi yanında olduğuna bak.'],
  hintsEn: ['The Cloud Forest: The way out is on the right, but the path turns left once. The rope throws you across from where you stand: before you dash, check which side of the ring you are on.'],
  npcs: [{ name: 'Biyolog Tatiana', look: 'kg2CcLg', text: 'Burada ağaçlar bulutu tarar, su dallardan damlar. Boğan incir sardığı ağaçtan uzun yaşar; ağaç çürüyüp gidince içi boş bir kule kalır. Şu soldakinin kovuğunda bir şey bana mavi mavi bakıyor. İkinci dalda herkes aceleyle sola geçer; ben geçmedim, uçuverdim oraya.' }],
  npcsEn: [{ name: 'Tatiana the Biologist', text: 'Here the trees comb the clouds and the water drips from their branches. A strangler fig outlives the tree it wraps; when that tree rots away, a hollow tower is left. Something in the hollow of the one on the left keeps looking at me, very blue. On the second branch everyone hurries over to the left side; I didn’t, and flew straight into it.' }],
  chunks: [
    [
      '     ########                                       ###   ###     ',
      '     ########                                       ###   ###     ',
      '     ########                                             ###     ',
      '     ########                                             ###     ',
      '     ########                                             ###     ',
      '     ########                                  ŝ  #####   ###     ',
      '     ####   %                                     vv###   ###     ',
      '     ####!  %    ŝ         F       ŝ                ###   ###     ',
      '     ########         ########         XXXX         ###   ###     ',
      '     ########              ###                      ###   ###     ',
      '                           ###                      ###   ###     ',
      '                           ###                      ###   ###     ',
      '                           ###                      ###   ###     ',
      '               ######   ŝ  ###                      ###   ###     ',
      '                           ###                      ###   ###     ',
      '                           ###                      ###   ###     ',
      '                           ###                      ###   ###     ',
      '                 ŝ         ###                      ###           ',
      '                     #########                      ###           ',
      ' ?   n                     ###                      ###           ',
      '##############             ###                      ##############',
      '##############             ###                      ##############',
      '##############################^^^^^^^^^^^^^^^^^^^^^^##############',
      '##################################################################',
    ],
  ],
}
