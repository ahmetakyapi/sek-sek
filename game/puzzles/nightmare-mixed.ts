import type { Challenge } from '../challenges'

/**
 * Kâbus Parkurları, karma (`tier: 'kabus'`): yürüyen bant (`7` sağa, `8` sola), kanat halkası (`9`), ışınlanma kapıları,
 * uçuş tüyü ve hazine sandığı birlikte. Bant ucunda dikenli çukur varsa banda inişten sonra en az 4 karo pay, banda karşı
 * zıplayışta boşluk en çok 2 karo; halka zincirinde halkalar arası en çok 5 karo yatay, 3 karo yukarı, başı ve sonu zeminde.
 * Kanıt: `BUDGET=40000 npx tsx scripts/verify-challenges.ts <id>` (`par`), altın `BUDGET=150000 npx tsx scripts/fast-time.ts <id>`.
 */
export const NIGHTMARE_MIXED: Challenge[] = [
  // Zincirli Bedesten (yürüyen bant + ışınlanma + anahtar + hazine sandığı + gizli köprü + çatlak taş + dash).
  // Fikir: bakırcı tezgâhları arasında bantlar, hangi kapının nereye çıktığını çözmek.
  // Bakırcılar Çarşısı: dibi taş bantlarda öğret (sağa bant atlayışı uzatır, sola bant geri iter), sonra dikenli çukurun
  // üstünde yüksek bantlar (karşı banda iniş en az 4 karo pay, banda karşı boşluk 2 karo).
  // Kapı salonu: tavana dayanan duvarın önünde sağa bant oyuncuyu mercan kapıya (2) taşır, o geri yollar (bayrağın üstündeki
  // sahanlık); doğru kapı altın (3), tezgâhın üstünde: bandın ucunda mercanın üstünden zıpla.
  // Anahtar ve sandık: anahtar yolun üstünde, bantlı dikenli çukurlar, sandık açılınca 14 karoluk köprü belirir.
  // Bakır merdiven: sola bandın ucunda turkuaz kapı (1) duvarın ardındaki sahanlığa; inen bantlar, beş karoluk dash, çatlak taş.
  // Kapılar iki yönlü ve kapansız: geri girilen kapı güvenli bir yere çıkar
  {
    id: 'kabus-gaziantep-bedesten',
    level: 'gaziantep',
    name: 'Zincirli Bedesten',
    tier: 'kabus',
    from: 0,
    to: 0,
    par: 31.3,
    gold: 27,
    map: [
      '                                                                                                             ####                                                                         ####                                                            ',
      '                                                                                                             ####                                                                         ####                                                            ',
      '                                                                                                             ####                                                                         ####                                                            ',
      '                                                                                                             ####                                                                         ####                                                            ',
      '                                                                                                             ####                                                                         ####                                                            ',
      '                                                                                                             ####                                                                         ####                                                            ',
      '                                                                                                             ####                                                                         ####                                                            ',
      '                                                                                                             ####                                                                         ####                                                            ',
      '                                                                                                             ####                                                                         ####                 f                                          ',
      '                                                                                                             ####                                                                         ####  1                                                         ',
      '                                                                                                             ####                                                                         ###########                                                     ',
      '                                                                                                             ####                                                                         ###########                                                     ',
      '                                                                                                             ####                                                                         ####          777777                                            ',
      '                                                                                                             ####                                                                         ####                                                            ',
      '                                                                  f                                          ####                                                                         ####                   8888888                                  ',
      '                                                                                  2                          ####                                                                         ####                              F                             ',
      '                                                                                ####                         ####                                                f                        ####                            #####     777777XXX             ',
      '                                                                                                       3     ####                                                                         ####                                                        E   ',
      '                                                  ###77777777   8888888                               ###    ####                                                                         ####                                                  ##########',
      '  P                         e                     ###                       F                     2   ###    ####   3  F  K                          e  5                   F           1 ####                                                  ##########',
      '##########777777777777   #######888888888888  #######                    ###############7777777777##############################777777   88888888  ########66666666666666###########888888####                                                  ##########',
      '######################^^^###################^^#######^^^^^^^^^^^^^^^^^^^^#############################################################^^^^^^^^^^^^^########^^^^^^^^^^^^^^#####################^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^##########',
      '##########################################################################################################################################################################################################################################################',
      '##########################################################################################################################################################################################################################################################',
    ],
  },
  // Göbeklitepe Taşları (kanat halkası + uçuş tüyü + ışınlanma + yürüyen bant + çatlak taş + dash). Kâbus'un en zoru.
  // Fikir: T biçimli dikilitaşların arasında halkadan halkaya, tüyle uçarak, kapılarla kazı çukurlarına inip çıkmak.
  // Tepe yolu: halka önce dibi taş çukurda (düşen yürüyüp çıkar), sonra 7 karoluk dikenli çukurda, sonra bantla birlikte
  // (sağa banttan halkaya, halkadan sola banda iniş, banda karşı 2 karo).
  // Dikilitaşlar: sola bandın ucunda turkuaz kapı (1) duvarın ardındaki sahanlığa; tüyle 10 karoluk uçurumdan dikilitaşa,
  // oradan iki halkayla (her biri 4-5 karo) 12 karoluk boşluk.
  // Kazı çukuru: dibinde sağa bant oyuncuyu mercan kapıya (2) taşır, kapı duvarın ardındaki sahanlığa; bantlı sahanlıktan
  // yukarı tırmanan iki halka, sola banda iniş.
  // Son taş: tüyle 10 karoluk uçurumdan yüksek taşa, çatlak taş, bant, beş karoluk dash, altın kapı (3), iki halkayla 11 karo.
  // Halka zincirleri iki halkalı, başı ve sonu taş; kapılar iki yönlü ve kapansız
  {
    id: 'kabus-sanliurfa-gobeklitepe',
    level: 'sanliurfa',
    name: 'Göbeklitepe Taşları',
    tier: 'kabus',
    from: 0,
    to: 0,
    par: 40.6,
    gold: 37,
    map: [
      '                                                                                                 ####                                                                    ####                                                                                    ####                             ',
      '                                                                                                 ####                                                                    ####                                                                                    ####                             ',
      '                                                                                                 ####                            f                                       ####                                                                                    ####                             ',
      '                                                                                                 ####                                                                    ####                                                                           f        ####                             ',
      '                                                                                                 ####                                                                    ####                                                  #######                           ####                             ',
      '                                                                                                 ####                                                                    ####                                                  #######                           ####                             ',
      '                                                                                                 ####                                                                    ####                      9              F 4                  XXX                       ####                             ',
      '                                                                                                 ####                         9    9    F                                ####                 9        88888888  ####                                          3 ####                             ',
      '                                                                                                 ####                  ####            ####                              ####  2                                 ####                        777777###     ##########                             ',
      '                                                                                                 ####   1  4           ####            ####                              ############777777                      ####                                      ##########                             ',
      '                                                                                                 ############          ####            ####                              ############                            ####                                      ##########                             ',
      '                                                                                                 ############          ####            ####                              ####                                    ####                                      ##########                             ',
      '                                                                                                 ####                  ####            ####  77777777                    ####                                    ####                                      ##########                             ',
      '                                                                                                 ####                  ####            ####                     e        ####                                    ####                                      ##########                             ',
      '                                                                                                 ####                  ####            ####             ##############   ####                                    ####                                      ##########                             ',
      '                                                                                                 ####                  ####            ####             ##############   ####                                    ####                                      ##########                             ',
      '                                                                                                 ####                  ####            ####             ##############   ####                                    ####                                      ##########                             ',
      '                  9               9                9                                             ####                  ####            ####             ##############   ####                                    ####                                      ##########         9   9               ',
      '                                                                                                 ####                  ####            ####             ##############   ####                                    ####                                      ##########                             ',
      '  P                                                                 F                         1  ####                  ####            ####             ##############  2####                                    ####                                      ##########  3 F                    E   ',
      '###############       #########       7777777777       88888888  #######################888888#######                  ####            ####             ##############77#####                                    ####                                      ################           ############',
      '###############       #########^^^^^^^##########^^^^^^^########^^####################################^^^^^^^^^^^^^^^^^^####^^^^^^^^^^^^####^^^^^^^^^^^^^#####################^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^####^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^################^^^^^^^^^^^############',
      '##################################################################################################################################################################################################################################################################################################',
      '##################################################################################################################################################################################################################################################################################################',
    ],
  },
]
