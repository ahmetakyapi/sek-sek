import type { Prelude } from './types'

/**
 * Siq Yankı Geçidi: iki plaka, iki perde. Plaka perdelerin rengini çevirir: `[` perdesi plaka basılana dek kapalı, `]` perdesi açıktır;
 * basınca `[` açılır, `]` yanar. Yerdeki ilk plaka sol perdeyi açar; bacadan sonraki ikinci plaka onu geri kapatıp sağ
 * perdeyi açar (ses gider, yankı gelir). Baca oklu; nazar boncuğu bacanın sağ yüzündeki karanlık oyukta. Son baca çatlak taşla biter.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Yankı Geçidi: iki plaka, iki perde. Yerdeki ilk plaka sol perdeyi açar; bacadan sonraki plaka onu kapatıp sağ perdeyi açar. Ok geçince bacadan sek.'],
  hintsEn: ['Echo Passage: two plates, two curtains. The first plate on the ground opens the left curtain; the plate after the shaft closes it and opens the right one. Bounce once the arrow has passed.'],
  npcs: [{ name: 'Kervancı Nasır', look: 'eg5zsF', text: 'Kanyonda ses duvardan duvara gider, geri döner; bu geçitte plaka da öyle. Birinci plaka sesi yollar, ikincisi yankıyı getirir. Bacanın sağ yüzündeki karanlık ağza bak: yankı oraya sığınır, bir şey bırakmış olabilir.' }],
  npcsEn: [{ name: 'Nasir the Caravan Man', text: 'In the Siq, sound travels from wall to wall and comes back; the plates in this passage do the same. The first plate sends the sound, the second brings the echo. Look at the dark opening on the right side of the shaft: the echo takes shelter there, and it may have left something behind.' }],
  chunks: [
    [
      '                  [  ####             ]     ####              ',
      '                  [  ####             ]     ####              ',
      '                  [  ####             ]     ####              ',
      '                  [  ####             ]     ####              ',
      '                  [  ####             ]     ####              ',
      '                  [  ####             ]     ####              ',
      '                  [  ####             ]     ####              ',
      '                  [  ####             ]     ####              ',
      '                  [  ####             ]     ####              ',
      '                  [  ####   #####     ]     ####              ',
      '                  [  ####  <#####     ]     ####   XXX        ',
      '                  [  ####   #####     ]     ####   ###        ',
      '                  [  ####>  #####     ]     ####>  ###        ',
      '                  [  ####   #####     ]     ####   ###        ',
      '                  [  ####   #####     ]     ####   ###        ',
      '                  [  ####   #####     ]     ####   ###        ',
      '                  [         #####     ]            ###        ',
      '                  [         #####     ]            ###        ',
      '                  [         #   %     ]            ###        ',
      ' ?  n    F   _    [         # ! %   _ ]   F        ###        ',
      '##############################################################',
      '##############################################################',
      '##############################################################',
      '##############################################################',
    ],
  ],
}
