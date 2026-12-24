import type { Prelude } from './types'

/**
 * Grant Park'ın Buckingham Çeşmesi: fıskiyelerin su sütunları (N) yükselip alçalır, oyuncuyu kademeden kademeye taşır.
 *  1. Alt fıskiye: kıyıdan en alçaktayken üstüne zıpla, seni alt kademeye taşır. Havuz kış için boşaltılmış: düşen
 *     dibinden yürüyüp kıyıya çıkar, yeniden dener.
 *  2. Üst fıskiye ters fazda: alt fıskiye tepedeyken o dipte, kademede bekle, hizana inince bin, tepede üst kademeye atla.
 *  3. Sınav: son havuz dikenli. İki fıskiye eşit aralıkla, ters fazda iner çıkar; yan yana geldikleri anda öbürüne atla,
 *     alçaktayken karşı kıyıya in.
 *  Nazar boncuğu: üst kademeden basamaklarla inince son basamağın arka yüzünde karanlık bir aralık (%); geri dönüp gir.
 */
export const prelude: Prelude = {
  medal: 45,
  hints: ['Buckingham Çeşmesi: fıskiye en alçaktayken üstüne zıpla, tepede kademeye atla. Son havuz dikenli: iki fıskiye yan yana geldiği anda öbürüne atla.'],
  hintsEn: ['Buckingham Fountain: jump onto a jet when it is at its lowest and leap onto the tier at the top. The last basin is spiked: leap to the other jet the moment the two pass each other.'],
  npcs: [{ name: 'Çeşmeci Bernadette Teyze', look: 'ky6bgB', text: 'Buckingham Çeşmesi 1927’den beri Grant Park’ın ortasında; akşamları ışıklarla dans eder. Üst kademeden basamaklarla inince arkana bak: son basamağın dibindeki karanlık aralıkta mavi bir şey parlıyor. Son havuzu bu kış boşaltmadılar, dibi dikenli: fıskiyeler yan yana gelmeden atlama.' }],
  npcsEn: [{ name: 'Auntie Bernadette of the Fountain', text: 'Buckingham Fountain has stood in the middle of Grant Park since 1927; in the evenings it dances with lights. When you come down the steps from the upper tier, look behind you: something blue glints in the dark gap at the foot of the last step. They didn’t drain the last basin this winter and its bottom is spiked: don’t jump until the jets are side by side.' }],
  chunks: [
    [
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                           :                                            ',
      '                           NNN  #####                                   ',
      '                                #####                                   ',
      '                                #####                                   ',
      '                                #######                                 ',
      '              :                 #######         :    :                  ',
      '                   ######       #######         NN                      ',
      '                   ######  :    #########                               ',
      '                   ######       #########                               ',
      '                   ######       ###########                             ',
      '                   ######       ######### %          NN                 ',
      ' ?  n         NNN  ######       #########!%     :    :       F          ',
      '############  #    ######       ################          ##############',
      '################################################^^^^^^^^^^##############',
      '########################################################################',
      '########################################################################',
    ],
  ],
}
