import type { Challenge } from '../challenges'

/**
 * Kâbus Parkurları, dünya defterleri B (`tier: 'kabus'`): Asya ve Avrupa defterlerinin yeni mekanikleri birlikte.
 * Floransa: ışık lambası (`Ş` `Ğ`), dönen ayna (`ñ` `Ñ`), alıcı (`Ü`), ışık kapısı (`Ä`) ve tahterevalli (`ï` `Ï` `ë`).
 * Taipei: tahterevalli, bambu yayı (`ı`), uçurtma (`ü`, hattın iki ucu `|`) ve baca sekmesi.
 * Tahterevalli modülü `tests/mechanics*.test.ts` "seesaw" ölçüsündedir: kenardan 3 karo düşüp yüksek yarıya sert iniş, 12 karoluk
 * çukur, karşı ada iki karo aşağıda. Kapılar en yakın alıcıya bağlanır (her kapı grubunun alıcısı kendi parçasında, en yakını o).
 * Kanıt: `BUDGET=40000 npx tsx scripts/verify-challenges.ts <id>` (`par`), altın `BUDGET=150000 npx tsx scripts/fast-time.ts <id>`.
 */
export const NIGHTMARE_WORLD_B: Challenge[] = [
  // Duomo Kubbesi (ışık + ayna + kapı + tahterevalli). Fikir: kubbeyi ören usta gibi ışığı doğru sırayla yönlendirmek.
  // Signoria: tahterevalli taş dipli çukurda (düşen merdivenle çıkar), lamba ve tek ayna ilk kapıyı açar.
  // Santa Trinita: dikenli 12 karoluk çukuru tahterevalliyle aş; adadaki ayna, kapının ardındaki lambanın ışınını alıcıya çevirir.
  // Kubbe galerisi: yerdeki ayna (A) ışını tavandaki deliğe, oradaki aynaya (B) yollar; B ışını sola, baca kapağının alıcısına verir.
  // Bacadan galeriye çık, B'nin üstüne in: ışın sağa döner, çıkış açılır (kapak kapanır). Sıra ters olmaz: B ancak kapaktan sonra.
  // Duomo: iki tahterevalli zinciri; ilk adadaki ayna ikinci tahterevallinin kenarını açar, ikinci adadaki ayna çıkışı
  {
    id: 'kabus-floransa-isik',
    level: 'floransa',
    name: 'Duomo Kubbesi',
    tier: 'kabus',
    from: 0,
    to: 0,
    par: 44,
    // fast-time 27,25 sn; hızlı yol Santa Trinita çıkışındaki düşmanla (e) 2 kez ölür: × 1,3
    gold: 36,
    map: [
      '                                                       Ä                                         Ä                #####################################                                     Ä                               Ä           ',
      '                                                       Ä                                         Ä                #                               Ä                                         Ä                               Ä           ',
      '                                                       Ä                                         Ä                #                               Ä                                         Ä                               Ä           ',
      '                                                       Ä                                         Ä                #                               Ä                                         Ä                               Ä           ',
      '                                                       Ä                                         Ä                #                               Ä                                         Ä                               Ä           ',
      '                                                       Ä                                         Ä                #                               Ä                                         Ä                               Ä           ',
      '                                                       Ä                                         Ä                #                               Ä                                         Ä                               Ä           ',
      '                                                       Ä                                         Ä                #                               Ä                                         Ä                               Ä           ',
      '                                                       Ä                                         Ä                #                               Ä                                         Ä                               Ä           ',
      '                                                       Ä                                    Ü    Ä                #                               Ä                                         Ä                          Ü    Ä           ',
      '                                                       Ä                                         Ä                #     Ü  Ñ                   Ü  Ä                                       Ü Ä                               Ä           ',
      '                                                       Ä                                         Ä                ######### ##ÄÄÄ#####^^^#############                                      Ä                               Ä           ',
      '                                                 Ü     Ä                                         Ä                           #   #                                                          Ä                               Ä           ',
      '                                                       Ä                                         Ä                           #   #                                                          Ä                               Ä           ',
      '                                                       Ä                                         Ä                           #   #                                                          Ä                               Ä           ',
      '                                                       Ä                                         Ä                           #   #                                                          Ä                               Ä           ',
      '          ########                                     Ä          ########                       Ä                           #   #                            ########                      Ä########                       Ä           ',
      '          ########                                     Ä          ########                  ñ    Ä   Ğ                       #   #                            ########              F Ş   Ñ Ä########                  ñ    Ä   Ğ   E   ',
      '        ##########            ########                 Ä        ##########            ###################                        #                          ##########            ###################            #######################',
      '  P     ##########          ##########    Ş      Ñ     Ä   F    ##########            ###################   e  F    Ş      Ñ     #                      F   ##########            ###################            #######################',
      '################## ëëÏëë    ############################################## ëëÏëë      ################################   ############################################# ëëÏëë      ################### ëëÏëë      #######################',
      '##################        ################################################            ################################^^^#############################################            ###################            #######################',
      '##################        ################################################^^^^^^^^^^^^################################################################################^^^^^^^^^^^^###################^^^^^^^^^^^^#######################',
      '########################################################################################################################################################################################################################################',
    ],
  },
  // Jiufen Fener Sokağı (tahterevalli + bambu yayı + uçurtma + baca sekmesi). Fikir: fener sokağında yaydan uçurtmaya.
  // Shilin: bambu yayı taş dipli çukurda (bekle, kendiliğinden fırlatır), sonra 10 karoluk dikenli çukur (tam zamanında ya da dash).
  // Jiufen: uçurtma taş dipli çukurda, bacadan kuleye, kuleden 16 karoluk dikenli çukura uçurtma.
  // Tamsui: tahterevalli taş dipli çukurda, bacalı kuleden dikenli çukura sert iniş.
  // Fener zinciri: baca → tahterevalli → bambu → uçurtma, hepsi dikenli çukurların üstünde
  {
    id: 'kabus-taipei-fener',
    level: 'taipei',
    name: 'Jiufen Fener Sokağı',
    tier: 'kabus',
    from: 0,
    to: 0,
    par: 52.9,
    // fast-time 32,70 sn × 1,15
    gold: 38,
    map: [
      '                                                                                                                                                                                                                                                                ',
      '                                                                                                                                                                                                                                                                ',
      '                                                                                                                                                                                                                                                                ',
      '                                                                                                                                                                                                                                                                ',
      '                                                                                                                                                                                                                                                                ',
      '                                                                                                                                                                                                                                                                ',
      '                                                                                                                                                                                                                                                                ',
      '                                                                                                                                                                                                                                                                ',
      '                                                                      #                                                                           #                                       #                                                                     ',
      '                                                                      #     |ü                    |                                               #                                       #                                                                     ',
      '                                                                      #                                                                           #                                       #                                                                     ',
      '                                                                      #                                                                           #                                       #                                        |ü                   |       ',
      '                                                                      #   ######                ########                                          #   #######                             #   #######                                                           ',
      '                                                                      #   ######                ########                                          #   #######                             #   #######                ı           F                          E   ',
      '                                                                      #   ######                ########                                          #   #######            ##########       #   #######            #####         #########              ##########',
      '                                                                      #   ######                ########                                          #   #######            ##########       #   #######            #####         #########              ##########',
      '                                                                      #   ######                ########          ########                        #   ####### ëëÏëë      ##########       #   ####### ëëÏëë      #####         #########              ##########',
      '                                               |ü              |      #   ######                ########          ########                        #   #######            ##########       #   #######            #####         #########              ##########',
      '                                                                          ######                ########        ##########            ########        #######            ##########           #######            #####         #########              ##########',
      '  P      ı              e    ı             F                      e       ######                ########    F   ##########          ########## F      #######            ##########   F       #######            #####         #########              ##########',
      '##########         ###########          ##########            ##################                ########################## ëëÏëë    #########################            ############################            #####         #########              ##########',
      '##########       #############          ##########          ####################                ##########################        ###########################            ############################            #####         #########              ##########',
      '##########       #############^^^^^^^^^^##########          ####################^^^^^^^^^^^^^^^^##########################        ###########################^^^^^^^^^^^^############################^^^^^^^^^^^^#####^^^^^^^^^#########^^^^^^^^^^^^^^##########',
      '################################################################################################################################################################################################################################################################',
    ],
  },
]
