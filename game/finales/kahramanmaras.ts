import type { Prelude } from './types'

/**
 * Dondurma kazanı: iskeledeki boşluğun taşları ritim taşıdır (`{` ile `}` 1,6 sn'de yer değiştirir, kaybolmadan yanıp söner).
 * Ocağın basamakları ritimsiz: ritim basamağında çözücünün yolu oyunda tekrarlanamadı (rhythmHold anlık görüntüde yok).
 *  1. Ocağın taş basamaklarından kazanın iskelesine çık (iskelede bayrak).
 *  2. İskelede önce dikenli boşluğun üstünde üç ritim taşı, sonra dövme tokmakları (`Y`): yanıp sönünce bekle,
 *     kalkınca geç. Ritim ile tokmak sırayla okunur; aralarında düz iskele, her tokmağın iki yanında bekleme yeri
 *     (çözücü ritim evresini ve tokmak saatini birlikte durum saymasın diye bölgeler on karodan uzak).
 *  3. Kazanın ağzına çık, öbür yandan meydana atla.
 * Nazar boncuğu kazanın altındaki ocakta: inince arkada kalan karanlık ateş ağzından (%) girilir
 * (meydancı: "kazan yukarıda kaynar, ateşi aşağıda yanar; inince arkana bak").
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Dondurma kazanı: ritim taşı yanıp sönerken öbürüne atla; tokmak yanıp sönünce bekle, kalkınca geç!'],
  hintsEn: ['The ice cream vat: jump to the next rhythm stone while this one flashes; wait while the hammer flashes, pass when it rises!'],
  npcs: [{ name: 'Kazancı Nevin Hanım', look: 'teyze', text: 'Kazan yukarıda kaynar, ateşi aşağıda yanar. Kazandan inince arkana bak; ocağın ağzında bir göz parlıyor.' }],
  npcsEn: [{ name: 'Nevin Hanım of the Vat', text: 'The vat boils up top, its fire burns down below. When you come down from the vat, look behind you; an eye is glinting in the mouth of the stove.' }],
  chunks: [
    [
      '                                                                    ',
      '                                                                    ',
      '                                                                    ',
      '                                                                    ',
      '                                           ############             ',
      '                                           ############             ',
      '                                              Y    Y                ',
      '                                                                    ',
      '                                                                    ',
      '                                                                    ',
      '                                                       #       #    ',
      '                   F                                   #########    ',
      '                 #####{{{ }}} {{{ ##############################    ',
      '                 #####            ##############################    ',
      '              ########^^^^^^^^^^^^##############################    ',
      '              ##################################################    ',
      '           #####################################################    ',
      '           #####################################################    ',
      '        ####################################################   %    ',
      ' ?  n   ####################################################!  %    ',
      '####################################################################',
      '####################################################################',
      '####################################################################',
      '####################################################################',
    ],
  ],
}
