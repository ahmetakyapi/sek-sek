import type { CityRoad } from './types'

/**
 * San Francisco ana yolu, dört parça (Zor: dash + duvar sekmesi + zamanlama; kablolu tramvay /, derin su W, dost deniz
 * aslanı k, düşman e f). Kuzeyden güneye: Fisherman's Wharf'tan Hyde Caddesi'nin tramvayıyla Lombard'a, oradan Chinatown'a.
 *  1. Fisherman's Wharf: ekşi mayalı ekmek fırıncısının tezgâhı başta. Kuru çukurda dash öğretilir; Pier 39'un iskele kazığı
 *     derin suyun üstünde (düşen kıyıya yüzer), deniz aslanı kıyıda. Ghirardelli'nin kemerli geçidinin asılı duvarı ile eski
 *     çikolata fabrikası arasındaki üç karoluk boşlukta duvar sekmesi; ilk somun fabrikanın damında. İnince dikenli çukurda
 *     zıpla + dash, sokakta düşman e.
 *  2. Powell-Hyde hattı: kablolu tramvay önce güvenli kablo kanalının üstünde, bayraktan sonra dikenli hendeğin üstünde.
 *     Hattın sonunda tramvay müzesinin (eski depo) basamaklarından dama çık; damdan inince arka yüzdeki karanlık ağızda (%)
 *     gizli pul (Gripman söyler: inince arkana bak).
 *  3. Lombard Sokağı: çiçekli dönemeçler (= ) bir sağa bir sola, zikzak tırmanılır; Russian Hill'in tepesinde dikenli gül
 *     tarhı zıpla + dash ile aşılır, ikinci somun tarhın ötesinde. Basamaklardan inilir, uçan düşman f. Düzlükte sis düdüğünün
 *     ilk kalasları ({ }) kuru oluğun üstünde: ritim güvenli yerde öğrenilir.
 *  4. Chinatown: Ejderha Kapısı'nın çatısının altından geçilir; ardında iki takım kalas dikenli kazıyı örter (ritim sınavı). Pagoda kuleli binanın karanlık kapısından (%) girilir, içindeki
 *     üç karoluk merdiven boşluğunda duvar sekmesiyle tepeye çıkılır: üçüncü somun tepede, sağdaki pencereden çıkılır.
 *     Grant Avenue'da dikenli kazının üstünde fenerden fenere (=) atlanır, uçan düşman f. Meydan kapısı en sonda.
 */
export const road: CityRoad = {
  chunks: [
    [
      '                                          ##                                                        ',
      '                                          ##                                                        ',
      '                                          ##                                                        ',
      '                                          ##                                                        ',
      '                                          ##                                                        ',
      '                                          ##                                                        ',
      '                                          ##                                                        ',
      '                                          ##                                                        ',
      '                                          ##                                                        ',
      '                                          ##         C                                              ',
      '                                          ##                                                        ',
      '                                          ##                                                        ',
      '                                          ##   ############                                         ',
      '                                          ##   ############                                         ',
      '                                          ##   ############                                         ',
      '                                          ##   ############                                         ',
      '                                          ##   ############                                         ',
      '                                          ##   ############                                         ',
      '                                               ############                                         ',
      '  P   n s  ?                ==     k           ############     F     e                     z       ',
      '################     ####WWWWWWWW###########################################     ###################',
      '#########################WWWWWWWW###########################################^^^^^###################',
      '#########################WWWWWWWW###################################################################',
      '####################################################################################################',
    ],
    [
      '                                                                                                    ',
      '                                                                                                    ',
      '                                                                                                    ',
      '                                                                                                    ',
      '                                                                                                    ',
      '                                                                                                    ',
      '                                                                                                    ',
      '                                                                                                    ',
      '                                                                                                    ',
      '                                                                                                    ',
      '                                                                                                    ',
      '                                                                                                    ',
      '                                                                                                    ',
      '                                                                                                    ',
      '                                                                                                    ',
      '                                                                                                    ',
      '                                                                              #############         ',
      '                                                                              #############         ',
      '                                                                          #############   %         ',
      '  F  ?  n          |///                     |  F  |///               |    ############# $ %         ',
      '#######################                  #############            ##################################',
      '######################################################^^^^^^^^^^^^##################################',
      '####################################################################################################',
      '####################################################################################################',
    ],
    [
      '                                                                                                    ',
      '                                                                                                    ',
      '                                                                                                    ',
      '                                                                                                    ',
      '                                                                                                    ',
      '                                                                                                    ',
      '                                                                                                    ',
      '                                                                                                    ',
      '                                                                                                    ',
      '                                                    C                                               ',
      '                                  ########     ##############                                       ',
      '                             t    ########^^^^^##############                                       ',
      '                          ======= ###########################                                       ',
      '                                  ###########################                                       ',
      '                  =======         ###############################                 f                 ',
      '                                  ###############################                                   ',
      '                          ======= ###############################                                   ',
      '                     t            ##################################                                ',
      '                  =======         ##################################                                ',
      '  F  ?  n                         ##################################    F                           ',
      '###############################################################################{{{  }}}#############',
      '###############################################################################        #############',
      '################################################################################      ##############',
      '####################################################################################################',
    ],
    [
      '                                                                                                              ',
      '                                                                                                              ',
      '                                                                                                              ',
      '                                           #                                                                  ',
      '                                          ###                                                                 ',
      '                                         #####                                                                ',
      '                                        #######                                                               ',
      '                                        #######                                                               ',
      '                                        ##                                                                    ',
      '                                        ## C                                                                  ',
      '                                        ##   ##                                                               ',
      '                                        ##   ##                                                               ',
      '                                        ##   ##                                                               ',
      '                                        ##   ##                                                               ',
      '                                        ##   ##                   f                                           ',
      '                                        ##   ##                                                               ',
      '              ###########               ##   ##                                                               ',
      '                                        ##   ##                                                               ',
      '                                        %%   ##                                                               ',
      '  F ?  n                                %%   ##                ==   ==      F         e             E         ',
      '#########################  {{{  }}}  #######################             #####################################',
      '#########################            #######################^^^^^^^^^^^^^#####################################',
      '#########################^^^^^^^^^^^^#########################################################################',
      '##############################################################################################################',
    ],
  ],
}
