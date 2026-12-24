import type { Prelude } from './types'

/**
 * Tivoli'nin dönme dolabı: iki dişli (saat dişlisi `ç`), dört tepsili dolap saat yönünde döner. Çan iki kez çalınca (çekiç zile vurunca)
 * döner; sol bloktan 9 hizasındaki tepsiye bin, 3 hizasına gelince sağ bloğa in. İki dolabın arasındaki blokta dikenli bir çift var;
 * ikinci dolaptan sonra yol arenaya açılır. Çukurlar sığdır (iki karo), düşen yürüyüp çıkar.
 * Nazar boncuğu: başlangıcın üstündeki üç basamaklı kademede (yürü, zıpla, zıpla); sol bloktan geri atlayarak da çıkılır.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Tivoli’nin dönme dolabı: çan iki kez çalınca dişli çeyrek döner. Sol bloğun yanındaki tepsiye bin, karşı bloğa gelince in. Düşersen çukur sığdır, yürü. Başlangıcın üstündeki basamaklara da bak: orada bir göz parlıyor.'],
  hintsEn: ['Tivoli’s Ferris wheel: when the bell rings twice the gear turns a quarter. Step onto the tray beside the left block and get off when you reach the far block. If you fall the pit is shallow, just walk. Look at the steps above the start too: an eye glows up there.'],
  npcs: [{ name: 'Dönme Dolapçı Freja', look: 'ko1brL', text: 'Velkommen! Dönme dolabın dört sepeti var, çan iki kez çalınca çeyrek tur atar. Sepet önüne gelince atla; inerken acele etme. Yukarıdaki basamaklara çıkarsan parlayan bir göz bulursun; getirip bana da göster.' }],
  npcsEn: [{ name: 'Freja the Wheel Keeper', text: 'Velkommen! The Ferris wheel has four baskets and turns a quarter once the bell rings twice. Jump when a basket comes to the edge, and do not rush getting off. Climb the steps above and you will find a glowing eye; bring it over and show me.' }],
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
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '            !                                                           ',
      '            ##                                                          ',
      '                    çç       F   ^^           çç                        ',
      '         ##   ##          ################          ####################',
      '            ####          ################          ####################',
      '      ##    ####          ################          ####################',
      ' ? n  ## ^^ ####          ################          ####################',
      '###############          ################          #####################',
      '###############          ################          #####################',
      '########################################################################',
      '########################################################################',
    ],
  ],
}
