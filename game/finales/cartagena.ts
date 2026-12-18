import type { Prelude } from './types'

/**
 * Cartagena square road (Clock Tower plaza): a rope staircase of pendulums. The first rope (`ö`) lifts you four tiles to the balcony ledge,
 * a clock-tower chimney with crossing arrows is the only way across it, and the second rope (`Ö`, opposite phase) drops you back to the plaza.
 * The evil eye bead sits on the hovering wall of the chimney: you must step back over the gap to reach it.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Saat Kulesi meydanı: ilk halat seni balkona kaldırır, saat bacasından ok geçince sek. Kulenin sol çıkıntısında bir göz parlıyor: geri dönüp bak. Sonra ikinci halat ters evrede başlar: bekle, gelince asıl.'],
  hintsEn: ['The Clock Tower plaza: the first rope lifts you to the balcony; bounce up the clock chimney when an arrow passes. An eye glows on the tower’s left ledge: step back and look. The second rope starts in the opposite phase: wait, then grab it as it comes.'],
  npcs: [{ name: 'Relojero Gilberto', look: 'amca', text: 'Saat Kulesi yüz yılı aşkın zamandır aynı saati gösterir; sarkaçlarım da öyle: acele eden kaçırır. Halat sana doğru gelirken asıl, en uçta bırak. Kulenin sol çıkıntısına çıkan biri hep bir şey bulur.' }],
  npcsEn: [{ name: 'Clockmaker Gilberto', text: 'The Clock Tower has shown the same hour for over a century, and so do my pendulums: whoever hurries misses it. Grab the rope as it swings toward you, let go at the far end. Whoever climbs to the tower’s left ledge always finds something.' }],
  chunks: [
    [
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                          !                                             ',
      '                          ###>   ##########                             ',
      '                          ####   ##########                             ',
      '                          ####   ##########                             ',
      '                          ####   ##########                             ',
      '                          ####   ##########        ###                  ',
      '               ###        ####   ##########         Ö                   ',
      '                ö                <#########         Ö                   ',
      '                ö                ##########         Ö                   ',
      '                ö                ##########         Ö                   ',
      '                ö                ##########         Ö                   ',
      '                ö     #########################     Ö                   ',
      '                ö     #########################     Ö                   ',
      '                ö     #########################                         ',
      '  ?  n                #########################                   F     ',
      '##########            #########################            #############',
      '##########            #########################            #############',
      '##########^^^^^^^^^^^^#########################^^^^^^^^^^^^#############',
      '########################################################################',
    ],
  ],
}
