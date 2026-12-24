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
  npcs: [{ name: 'Çaycı Gulab', look: 'ey4egBm', text: 'Çayımı sütlü yapar, toprak bardakta veririm; yanında da sıcak kachori böreği. Kandiller yanınca hava ısınıp yükselir, uçurtmalar da buna binerek çıkar. Yüksek taşa varınca başını kaldır: boncuk bir kat yukarıda, küçük bir çıkıntıda.' }],
  npcsEn: [{ name: 'Gulab the Tea Seller', text: 'I make my tea with milk and pour it in clay cups, with a hot kachori on the side. When the lamps are lit the air warms and rises, and the kites ride it up. On the high stone lift your head: the bead is one level higher, on a small ledge.' }],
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
