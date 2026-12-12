import type { CityRoad } from './types'

/**
 * Venedik ana yolu, beş parça (Orta: bir dash ya da duvar sekmesi yeter; gondol `-`, derin su W, öldüren su ~, gelgit A
 * (acqua alta), asansör N, çatlak taş X, tünel ağzı %, düşman e f).
 *  1. Rialto: boncukçu ustanın tezgâhı başta, pazar sandıklarının üstünden küçük zıplayışlar. Rialto Köprüsü'nün basamakları
 *     Canal Grande'nin üstünden tepeye çıkar (ilk boncuk köprünün tepesinde); köprünün sağ ayağının dibinde karanlık bir
 *     sotoportego ağzı (%): içinde gizli pul (köprüden inince dönüp arkana bak). Gondolcu ve dost hayvan kıyıda. Dash, derin
 *     sulu küçük bir kanalın (rio, W) üstünde öğretilir: düşen yüzüp çıkar.
 *  2. Canal Grande: gondol önce derin suyun (W) üstünde öğretilir (düşen yüzer); bayrak durakta. İkinci gondol öldüren suyun
 *     (~) üstünden gider, rıhtıma dört karo kala durur: zıpla, havada dash at. Rıhtımda düşman e.
 *  3. Calli: dar sotoportegonun altından geçilir, küçük bir köprünün basamakları, çatlak taşlı fondamenta derin suyun üstünde
 *     (durursan kırılır, düşen yüzer). Bayrak. Bir sarayın taşan üst katının (barbacane) altından girilen 3 karoluk avluda
 *     duvar sekmesi; ikinci boncuk komşu sarayın damındaki altanada. Damdan basamaklarla inilir, uçan düşman f.
 *  4. Piazza San Marco, acqua alta: meydan gelgitle (A, 8 sn) dolar ve çekilir. İlk havuz öğretir: su çekilince passerelle
 *     basamaklarından inip dipten yürü, yükselince yüz. Çan kulesinin asansörü (N) belfry'ye çıkar (üçüncü boncuk); kuleden
 *     Bazilika'nın kubbelerine atlanır, basamak basamak inilir. Bayrak. İkinci havuz (Molo) on karo geniş, karşıda yüksek
 *     passerella: yalnız su yükselince yüzeyden sıçrayıp çıkılır. Rıhtımda düşman e.
 *  5. Palazzo Ducale: hepsi bir arada. Molo'nun çatlak taşları öldüren suyun üstünde (durmadan koş); Doçlar Sarayı'nın revakları
 *     su altında: saray tepeye dek katı, su çekilince altından dipten yürü (yüksekte dalınır ya da beklenir). Ponte della
 *     Paglia'nın basamakları (Ponte dei Sospiri arkada), Riva degli Schiavoni'de düşman e, bayrak, kanal ağzında zıpla + dash,
 *     uçan düşman f. Meydan kapısı San Zaccaria'nın vaporetto iskelesinde (Murano'ya giden tekne).
 */
export const road: CityRoad = {
  chunks: [
    [
      '                                                                                        ',
      '                                                                                        ',
      '                                                                                        ',
      '                                                                                        ',
      '                                                                                        ',
      '                                                                                        ',
      '                                                                                        ',
      '                                                                                        ',
      '                                                                                        ',
      '                                                                                        ',
      '                                                                                        ',
      '                                     C                                                  ',
      '                                                                                        ',
      '                                                                                        ',
      '                                   ######                                               ',
      '                                 ##########                                             ',
      '                               ##############                                           ',
      '                             ###################        ########                        ',
      '                  ##       ######          #######      %      #                        ',
      '  P  n s  ?   ##  ####   ########          #######  n   %    $ #   k             F      ',
      '#################################WWWWWWWWWW############################WWWWW############',
      '#################################WWWWWWWWWW############################WWWWW############',
      '#################################WWWWWWWWWW############################WWWWW############',
      '########################################################################################',
    ],
    [
      '                                                                                ',
      '                                                                                ',
      '                                                                                ',
      '                                                                                ',
      '                                                                                ',
      '                                                                                ',
      '                                                                                ',
      '                                                                                ',
      '                                                                                ',
      '                                                                                ',
      '                                                                                ',
      '                                                                                ',
      '                                                                                ',
      '                                                                                ',
      '                                                                                ',
      '                                                                                ',
      '                                                                                ',
      '                                                                                ',
      '                                                                                ',
      '   ?                             F                                    e         ',
      '############---WWWWWWWWWWWWW############---~~~~~~~~~~~~~|~~~####################',
      '############WWWWWWWWWWWWWWWW############~~~~~~~~~~~~~~~~~~~~####################',
      '############WWWWWWWWWWWWWWWW####################################################',
      '################################################################################',
    ],
    [
      '             ######                         ##                                  ',
      '             ######                         ##                                  ',
      '             ######                         ##                                  ',
      '             ######                         ##                                  ',
      '             ######                         ##                                  ',
      '             ######                         ##                                  ',
      '             ######                         ##                                  ',
      '             ######                         ##                                  ',
      '             ######                         ##                                  ',
      '             ######                         ##                                  ',
      '             ######                         ##        C                         ',
      '             ######                         ##   ##########                     ',
      '             ######                         ##   ##########                     ',
      '             ######                         ##   ##########                     ',
      '             ######                         ##   #############        f         ',
      '             ######                         ##   #############                  ',
      '             ######                         ##   #############                  ',
      '             ######     ####                     ################               ',
      '             %         #    #                    ################               ',
      '  F  ?  n    %       ###    ###         F        ################               ',
      '########################WWWW######XXXXXX########################################',
      '########################WWWW######WWWWWW########################################',
      '########################WWWW######WWWWWW########################################',
      '################################################################################',
    ],
    [
      '                                                                                          ',
      '                                                                                          ',
      '                                                                                          ',
      '                                                                                          ',
      '                                                                                          ',
      '                                                                                          ',
      '                                   C                                                      ',
      '                              :                                                           ',
      '                                 ####                                                     ',
      '                                 ####                                                     ',
      '                                 ####                                                     ',
      '                                 ####  ######                                             ',
      '                                 ####  ######                                             ',
      '                                 ####  ############                                       ',
      '                                 ####  ############                                       ',
      '                                 ####  ##################                                 ',
      '                                 ####  ##################                                 ',
      '                                 ####  #####################                              ',
      '                                 ####  #####################                        e     ',
      '  F  ?  n                     NNN####  #####################  F           ====##########  ',
      '#############AAAAAAAAAA#########################################AAAAAAAAAAAAAA############',
      '#############==AAAAAA==#########################################==AAAAAAAAAAAA############',
      '#############AAAAAAAAAA#########################################AAAAAAAAAAAAAA############',
      '##########################################################################################',
    ],
    [
      '                        ######                                                      ',
      '                        ######                                                      ',
      '                        ######                                                      ',
      '                        ######                                                      ',
      '                        ######                                                      ',
      '                        ######                                                      ',
      '                        ######                                                      ',
      '                        ######                                                      ',
      '                        ######                                                      ',
      '                        ######                                                      ',
      '                        ######                                                      ',
      '                        ######                                                      ',
      '                        ######                                                      ',
      '                        ######                                                      ',
      '                        ######                                                      ',
      '                        ######                                     f                ',
      '                        ######                                                      ',
      '                        ######         ####                                         ',
      '                        ######        #    #                                        ',
      '  F  ?                  ######      ###    ###   e   F                        E     ',
      '#########XXXXXXX####AAAA######AAAA#####WWWW###############~~~~######################',
      '#########~~~~~~~####AAAAAAAAAAAA==#####WWWW###############~~~~######################',
      '#########~~~~~~~####AAAAAAAAAAAAAA#####WWWW###############~~~~######################',
      '####################################################################################',
    ],
  ],
}

