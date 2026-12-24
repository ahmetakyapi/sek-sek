import type { Prelude } from './types'

/**
 * Cartagena square road (Clock Tower plaza): a rope staircase of pendulums. The first rope (`ö`) lifts you four tiles to the balcony ledge,
 * a clock-tower chimney with crossing arrows is the only way across it, and the second rope (`Ö`, opposite phase) drops you back to the plaza.
 * The evil eye bead sits on the hovering wall of the chimney: you must step back over the gap to reach it.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Saat Kulesi’nin önü: ilk halat seni balkona kaldırır, saat bacasında ok geçince sek. Kulenin sol çıkıntısında bir göz parlıyor. İkinci halat uzaktayken bekle, sana gelirken zıplayıp tutun.'],
  hintsEn: ['In front of the Clock Tower: the first rope lifts you to the balcony; bounce up the clock shaft once an arrow passes. An eye glows on the tower’s left ledge. Wait while the second rope is far away, then jump and grab it as it swings toward you.'],
  npcs: [{ name: 'Saatçi Gilberto', look: 'ey4ogGg', text: 'Saat Kulesi yüz yılı aşkın zamandır kente saati söyler; sarkaçlarım da öyle: acele eden kaçırır. Halat sana doğru gelirken asıl, en uçta bırak. Kulenin sol çıkıntısına çıkan biri hep bir şey bulur.' }],
  npcsEn: [{ name: 'Clockmaker Gilberto', text: 'The Clock Tower has told the city the time for over a century, and so do my pendulums: whoever hurries misses it. Grab the rope as it swings toward you, let go at the far end. Whoever climbs to the tower’s left ledge always finds something.' }],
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
      '  ?  n                #########################              F          ',
      '##########            #########################            #############',
      '##########            #########################            #############',
      '##########^^^^^^^^^^^^#########################^^^^^^^^^^^^#############',
      '########################################################################',
    ],
  ],
}
