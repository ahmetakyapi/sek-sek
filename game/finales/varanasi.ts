import type { Prelude } from './types'

/**
 * Evening Air over the Ghats: the warm air that rises from thousands of evening lamps carries the kites (`V` thermals, a spike river of
 * steps below). Nothing else: no keys, no beams, no ropes.
 *  1. First thermal lifts you to the stone ledge on the right (top row one above the landing).
 *  2. Second thermal, taller, from that ledge to the high stone; the third drops in stages down to the far bank.
 *  3. The evil eye bead sits on a small ledge up a short thermal that stands on the high stone, on its left (look up from the high stone).
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Akşam Havası: gat basamaklarının üstünde kandillerin ısıttığı hava kabarıyor. Havaya gir, yükselirsin; tepede yana adım at. Yüksek taşta tepeye bak: nazar boncuğu bir yukarıda.'],
  hintsEn: ['Evening Air: the air warmed by the lamps rises above the ghat steps. Step into it and you float up; at the top step sideways. On the high stone, look up: the evil eye bead waits one ledge higher.'],
  npcs: [{ name: 'Çaycı Gulab', look: 'amca', text: 'Akşam olunca kandiller yanar, hava ısınıp yükselir; uçurtmalar da buna binerek çıkar. Yükselen havaya gir, tepesinde yana çık. Yüksek taşa varınca başını kaldır: boncuk bir kat yukarıda, küçük bir çıkıntıda.' }],
  npcsEn: [{ name: 'Gulab the Tea Seller', text: 'When evening comes the lamps are lit and the air warms and rises; the kites ride it up. Step into the rising air and leave it sideways at the top. On the high stone lift your head: the bead is one level higher, on a small ledge.' }],
  chunks: [
    [
      '                               VV                             ',
      '                           !   VV                             ',
      '                          #####VV                             ',
      '                          #####VV                             ',
      '                               VV                             ',
      '                          VVV  VV                             ',
      '                          VVV       F                         ',
      '                          VVV  ######                         ',
      '                          VVV  ######                         ',
      '                          VVV                                 ',
      '              VVV         VVV                                 ',
      '              VVV         VVV                                 ',
      '              VVV ######  VVV                                 ',
      '              VVV ######  VVV           #####                 ',
      '              VVV         VVV           #####                 ',
      '              VVV         VVV                                 ',
      '              VVV         VVV                                 ',
      '              VVV         VVV                   ####          ',
      '              VVV         VVV                   ####          ',
      ' ?  n     F   VVV         VVV                             ^   ',
      '#############                                        #########',
      '#############                                        #########',
      '#############^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#########',
      '##############################################################',
    ],
  ],
}
