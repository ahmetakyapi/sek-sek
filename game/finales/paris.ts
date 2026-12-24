import type { Prelude } from './types'

/**
 * Notre-Dame'ın çatısı: kurşun kaplı nef, uçan payandalar, çan kulesi. Kalaslar ritim bloğudur ({ }): çan her vurduğunda
 * (1,6 sn) iki takım yer değiştirir, gitmeden önce yanıp söner.
 *  1. Nefin çatı oluğu: kuru oluğun ortasında tek takım kalas ({). Kalas varken üstünden geçilir; düşen oluğun
 *     dibinden yürüyüp çıkar (öğretir).
 *  2. Bayraktan sonra uçan payandalar: dikenli avlunun üstünde iki takım kalas yan yana ({ sonra }); yanıp sönen kalastan
 *     öbürüne atlanır, ortadaki taş payandada soluklanılır (sınar).
 *  3. Çan kulesi: kapısının altından geçilir. Önündeki basamaktan kurşun saçağa çıkan, kulenin yüzündeki karanlık oyukta (%)
 *     nazar boncuğunu bulur (Zangoç Solène: "kapıdan geçmeden başını kaldır").
 */
export const prelude: Prelude = {
  medal: 50,
  hints: [
    'Notre-Dame’ın çatısı. Çan her vurduğunda kurşun kalaslar gelir ya da gider: kalas varken üstünden geç. Oluğa düşersen dibinden yürüyüp çık.',
    'Uçan payandalar: iki takım kalas, biri gelince öbürü gider. Yanıp sönen kalastan öbürüne atla, ortadaki taş payandada soluklan; altta dikenli avlu var.',
  ],
  hintsEn: [
    'The roof of Notre-Dame. Every time the bell strikes, the lead planks come or go: cross while the plank is there. If you fall into the gutter, walk out along the bottom.',
    'The flying buttresses: two sets of planks, one comes as the other goes. Jump from the blinking plank to the other one and catch your breath on the stone buttress in the middle; below lies a spiked courtyard.',
  ],
  npcs: [{ name: 'Zangoç Solène', look: 'ko5bsH', text: 'Bu çanları kırk yıldır ben çalarım. Her vuruşta çatının kalasları el değiştirir: kulağın çanda olsun, gözün kalasta. Kulenin kapısından geçmeden başını kaldır; kurşun saçağın üstünde karanlık bir oyuk var, eskiler oraya bir göz saklamış.' }],
  npcsEn: [{ name: 'Solène the Bell Ringer', text: 'I have rung these bells for forty years. With every stroke the roof planks change hands: keep your ear on the bell and your eye on the plank. Before you pass under the tower door, look up; above the lead eaves there is a dark hollow where the old folk hid an eye.' }],
  chunks: [
    [
      '                                                                ',
      '                                                                ',
      '                                                                ',
      '                                                                ',
      '                                                                ',
      '                                                                ',
      '                                                        ######  ',
      '                                                        ######  ',
      '                                                        ######  ',
      '                                                        ######  ',
      '                                                        ######  ',
      '                                                        ######  ',
      '                                                        ######  ',
      '                                                        ######  ',
      '                                                        %  ###  ',
      '                                                        % !###  ',
      '                                                     #########  ',
      '                                                        ######  ',
      '                                                  ##            ',
      ' ?  n              F ?                            ##            ',
      '#########  {{{{  #######{{{  }}}  ##  {{{  }}}  ################',
      '#########        #######          ##            ################',
      '##########      ########^^^^^^^^^^##^^^^^^^^^^^^################',
      '################################################################',
    ],
  ],
}
