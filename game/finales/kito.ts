import type { Prelude } from './types'

/**
 * Pichincha Kraterleri: dört yaylı krater, aralarında nöbet taşından üç sırt. Yay zıplayış saymaz; kraterin içine girişin sayılır:
 * kenardan yürüyerek düşen sayıyı değiştirmez, zıplayan değiştirir. Doğru okuma: yer → kalkan (yürü), kalkan → baklava (zıpla),
 * baklava → baklava (yürü), son sırttan yere iki yol da olur. Yanlış sırt çerçevedir, altı dikenli. Nazar boncuğu ikinci kraterin yayının tepesinde:
 * herkesin üstünden atladığı kraterin dibine inen alır (yayın fırlatışı oraya yeter, sonraki sırt yine doludur).
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Pichincha kraterleri: dipteki yay seni karşı sırta fırlatır ve zıplayış sayılmaz. Kraterin kenarından zıplayarak mı, yürüyerek mi ineceğini karşı sırtın işareti söyler.'],
  hintsEn: ['The craters of Pichincha: the spring at the bottom throws you to the far ridge and does not count as a jump. The mark on the far ridge tells you whether to jump into the crater or walk off its edge.'],
  npcs: [{ name: 'Dağ Rehberi Manuela', look: 'ko4wsT', text: 'Guagua Pichincha etkin bir yanardağdır; 1999’da uyanıp Kito’ya kül serpmişti. İkinci kraterin üstünden herkes atlayıp geçer; oysa dibindeki yayın tam tepesinde mavi bir göz parlıyor.' }],
  npcsEn: [{ name: 'Mountain Guide Manuela', text: 'Guagua Pichincha is an active volcano; in 1999 it woke up and dusted Quito with ash. Everyone leaps clean over the second crater; yet a blue eye glints right above the spring at its bottom.' }],
  chunks: [
    [
      '                                                              ',
      '                                                              ',
      '                                                              ',
      '                                                              ',
      '                                                              ',
      '                                                              ',
      '                                                              ',
      '                                                              ',
      '                                                              ',
      '                                                              ',
      '                                                              ',
      '                                                              ',
      '                                                              ',
      '                                                              ',
      '                                                              ',
      '                         !                                    ',
      '                                                              ',
      '                                                              ',
      '                                                              ',
      ' ?   n                                                        ',
      '#########     ééééééééé     ÉÉÉÉÉÉÉÉÉ     ÉÉÉÉÉÉÉÉÉ     ######',
      '#########                                               ######',
      '#########SSSS^^^^^^^^^^SSSS^^^^^^^^^^SSSS^^^^^^^^^^SSSS^######',
      '##############################################################',
    ],
  ],
}
