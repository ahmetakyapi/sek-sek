import type { Prelude } from './types'

/**
 * Grant Park'ın Buckingham Çeşmesi: fıskiyelerin su sütunları (N) yükselip alçalır, oyuncuyu kademeden kademeye taşır.
 *  1. Alt fıskiye: kıyıdan en alçaktayken üstüne zıpla, seni alt kademeye taşır. Havuz kış için boşaltılmış: düşen
 *     dibinden yürüyüp kıyıya çıkar, yeniden dener.
 *  2. Üst fıskiye ters fazda: alt fıskiye tepedeyken o dipte, kademede bekle, hizana inince bin, tepede üst kademeye atla.
 *  Nazar boncuğu: üst kademeden basamaklarla inince son basamağın arka yüzünde karanlık bir aralık (%); geri dönüp gir.
 */
export const prelude: Prelude = {
  medal: 45,
  hints: ['Buckingham Çeşmesi: fıskiyenin su sütunu yükselip alçalır. En alçaktayken üstüne zıpla, tepede kademeye atla; üst fıskiyeyi kademede bekle, hizana inince bin.'],
  hintsEn: ['Buckingham Fountain: the fountain’s water columns rise and fall. Jump on when one is at its lowest and leap onto the tier at the top; wait on the tier for the upper jet and step on when it comes down to your level.'],
  npcs: [{ name: 'Çeşmeci Marguerite Teyze', look: 'teyze', text: 'Buckingham Çeşmesi 1927’den beri Grant Park’ın ortasında; akşamları ışıklarla dans eder. Üst kademeden basamaklarla inince arkana bak: son basamağın dibindeki karanlık aralıkta mavi bir şey parlıyor.' }],
  npcsEn: [{ name: 'Auntie Marguerite of the Fountain', text: 'Buckingham Fountain has stood in the middle of Grant Park since 1927; in the evenings it dances with lights. When you come down the steps from the upper tier, look behind you: something blue glints in the dark gap at the foot of the last step.' }],
  chunks: [
    [
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                           :                                          ',
      '                           NNN  #####                                 ',
      '                                #####                                 ',
      '                                #####                                 ',
      '                                #######                               ',
      '              :                 #######                               ',
      '                   ######       #######                               ',
      '                   ######  :    #########                             ',
      '                   ######       #########                             ',
      '                   ######       ###########                           ',
      '                   ######       ######### %                           ',
      ' ?  n         NNN  ######       #########!%         F                 ',
      '############  #    ######       ######################################',
      '######################################################################',
      '######################################################################',
      '######################################################################',
    ],
  ],
}
