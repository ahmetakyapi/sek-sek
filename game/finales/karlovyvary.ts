import type { Prelude } from './types'

/**
 * Moser camhanesi: yürüyen ızgara aşağıdan bakınca kapı, yukarıdan bakınca zemindir. İlk baloncuk ızgaranın deliğinden yükseltir ama
 * yüksekteki kapağa süresi yetmez: sivri billurların altından, delikler sola yürürken sağa geçip ikinci baloncuğa varılır, o da kapağın deliğinden
 * çıkarır. Izgaradan düşen sol yanda salona, sağ yanda oluğa iner, ölmez. Nazar boncuğu kapağın üstünde solda: herkes sağdaki kapıya koşarken
 * ızgaranın götürdüğü yana giden bulur.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Moser Camhanesi: Izgaranın delikleri hep sola yürür. İlk baloncukla bir delikten yüksel, sonra ızgaranın üstünde sağa geç: ikinci baloncuk orada. Yukarıdaki sivri billurlara değme.'],
  hintsEn: ['The Moser Glassworks: The gaps in the grate always walk to the left. Ride the first bubble up through one, then cross the top of the grate to the right, where the second bubble waits. Keep clear of the crystals above.'],
  npcs: [{ name: 'Cam Ustası Hedvika', look: 'ko1dbB', text: 'Üflerken acele eden camı çatlatır, geç kalan hiç şekil veremez. Yukarıdaki kapağa çıkan hemen sağa, kapıya koşar. Ben ızgaranın yürüdüğü yana, sola bakarım: oradaki oyukta mavi bir cam parlıyor.' }],
  npcsEn: [{ name: 'Hedvika the Glassmaker', text: 'Hurry the breath and the glass cracks; wait too long and it never takes a shape. Everyone who gets above the high grate runs right, straight for the door. I look left, the way the gaps walk: in a hollow over there a piece of blue glass is shining.' }],
  chunks: [
    [
      '      ####################################',
      '      ##################     ;       #####',
      '      ##############         ;       #####',
      '      ##############         ;       #####',
      '      ############## !       ;####   #####',
      '      ##################ûûûûûû####   #####',
      '      ##################;    ;####   #####',
      '      ####vvvvvvvvvvvvv ;    ;####   #####',
      '      ####              ;    ;####   #####',
      '      ####                   ;####   #####',
      '      ####                   ;####   #####',
      '      ####             F   ē ;####   #####',
      '      ####ûûûûûûûûûûûû############   #####',
      '      ####;    ;#     ############   #####',
      '      ####;    ;#     ############   #####',
      '      ####;    ;##################   #####',
      '      ####;    ;##################   #####',
      '          ;    ;##################        ',
      '               ;##################        ',
      ' ?  n       ē  ;##################        ',
      '##########################################',
      '##########################################',
      '##########################################',
      '##########################################',
    ],
  ],
}
