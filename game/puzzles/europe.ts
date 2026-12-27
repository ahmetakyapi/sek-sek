import type { Challenge } from '../challenges'

/**
 * Usta Parkurları, Avrupa: Avrupa Defteri'nin mekaniklerini (açılır köprü, kanal teknesi, tramvay, gelgit) tek tek işler;
 * görünüş şehri bitince açılır (`courseOpen`). Ayrıntı game/puzzles/index.ts. Kanıt: `npx tsx scripts/verify-challenges.ts <id>`.
 */
export const EUROPE_COURSES: Challenge[] = [
  // açılır köprü (,): kıyıda zili dinleyip bekle, inince geç; iki köprünün arasındaki dikenli çukurun tavanında da diken
  // var (zıplanmaz, dash'le geçilir). Kanal teknesi (-) öldüren suyun üstünde dikenli tavanın altından taşır: teknede zıplanmaz.
  // Sonda dikenin üstünde çatlak taşlar: durmadan geç, son yarık zıplama + dash ister
  {
    id: 'usta-kopru-amsterdam',
    level: 'amsterdam',
    name: 'Herengracht Köprüleri',
    from: 0,
    to: 0,
    par: 20.0,
    gold: 21,
    map: [
      '                                                                                                                                            ',
      '                                                                                                                                            ',
      '                                                                                                                                            ',
      '                                                                                                                                            ',
      '                                                                                                                                            ',
      '                                                                                                                                            ',
      '                                                                                                                                            ',
      '                                                                                                                                            ',
      '                                                                                                                                            ',
      '                                                                                                                                            ',
      '                                                                                                                                            ',
      '                                                                                                                                            ',
      '                                                                                                                                            ',
      '                                                                                                                                            ',
      '                                                                                                                                            ',
      '                                                                                                                                            ',
      '                                      ###                   ########################                                                        ',
      '                                      vvv                   vvvvvvvvvvvvvvvvvvvvvvvv                                                        ',
      '                                                                                                                                            ',
      '  P                     F                             F                                 F                                             E     ',
      '############,,,,,,,,,,######,,,,,,,,,,   ,,,,,,,,,,######---~~~~~~~~~~~~~~~~~~~~~~~~~########   XX   XX   XX        XX   XX   ##############',
      '############          ######          ^^^          ######~~~~~~~~~~~~~~~~~~~~~~~~~~~~########                                 ##############',
      '############WWWWWWWWWW######WWWWWWWWWW###WWWWWWWWWW######~~~~~~~~~~~~~~~~~~~~~~~~~~~~########^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^##############',
      '############WWWWWWWWWW######WWWWWWWWWW###WWWWWWWWWW######~~~~~~~~~~~~~~~~~~~~~~~~~~~~#######################################################',
    ],
  },
  // tramvay (/): durakta zıplayıp bin, dikenli hendeğin üstünden dikenli tavanın altında taşır (zıplanmaz). İkinci hat
  // hendeğin ortasında biter: tramvay durunca karşı kıyıya zıplama + dash. Sonda dikenin üstünde ritim taşları ({ }):
  // vuruşu bekle, merdiveni inip çık
  {
    id: 'usta-tramvay-prag',
    level: 'prag',
    name: 'Malá Strana Tramvayı',
    from: 0,
    to: 0,
    par: 18.4,
    gold: 20,
    map: [
      '                                                                                                                          ',
      '                                                                                                                          ',
      '                                                                                                                          ',
      '                                                                                                                          ',
      '                                                                                                                          ',
      '                                                                                                                          ',
      '                                                                                                                          ',
      '                                                                                                                          ',
      '                                                                                                                          ',
      '                                                                                                                          ',
      '                                                                                                                          ',
      '                                                                                                                          ',
      '                                                                                                                          ',
      '                                                                                                                          ',
      '                                                                                                                          ',
      '             #############                #################                                                               ',
      '             vvvvvvvvvvvvv                vvvvvvvvvvvvvvvvv                                                               ',
      '                                                                                                                          ',
      '                                                                                                  {{                      ',
      '  P   |///                    |  F  |///                        |       F          }}        }}        }}           E     ',
      '############               #############                            #######   {{        {{                  ##############',
      '############^^^^^^^^^^^^^^^#############^^^^^^^^^^^^^^^^^^^^^^^^^^^^#######                                 ##############',
      '###########################################################################^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^##############',
      '##########################################################################################################################',
    ],
  },
]
