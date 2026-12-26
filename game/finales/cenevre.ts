import type { Prelude } from './types'

/**
 * Bilim Küresi (CERN): hızlandırıcı halkasında iki tur. İlk turda yük bacasından üst tünele çıkılır; mavi kapı yalnız oradadır ve
 * tünelin yolunu keser. Tünelin ağzındaki kırmızı kapının üstünden atlayan mavi kalır (değen geri dönüp maviyi yeniden alır): dikenli saçak onu iter (kırmızıyı çeker), çukurun
 * tavanı çeker, dibi kaldırır (kum saati ritim kalkanını açıkken dondurursa). Nazar boncuğu üst tünelin ağzının karşısındaki raftadır.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Bilim Küresi: Çıkışın tavanındaki taşların ters rengi gerek; onu üst tüneldeki kapı verir. Tünelin ağzındaki ikinci kapının üstünden atla.'],
  hintsEn: ['The Globe of Science: You need the opposite colour to the stones above the exit; the upper tunnel’s gate gives it. Jump over the second gate at the tunnel mouth.'],
  npcs: [{ name: 'Küre Rehberi Aurèle', look: 'eg2CuK', text: 'Bu ahşap küre 27 metre yüksekliğinde, Bilim ve Yenilik Küresi derler. Halkada herkes ileri bakar; üst tünelin ağzından çıkan biri karşısındaki rafa da baksın, orada mavi bir göz ona bakar.' }],
  npcsEn: [{ name: 'Aurèle the Globe Guide', text: 'This wooden sphere is 27 metres tall; we call it the Globe of Science and Innovation. In the ring everyone looks ahead, but if you come out of the mouth of the upper tunnel, look at the shelf across from you. A blue eye will be looking back.' }],
  chunks: [
    [
      '          ##########################################################',
      '          ##########################################################',
      '          ##########################################################',
      '          ##########################################################',
      '          ##########################################################',
      '                  ##################################################',
      '                  ##################################################',
      '                  ##################################################',
      '                                  ##################################',
      '              í     Í             ##################################',
      '              í     Í             ##################################',
      '          #####################   ##################################',
      '     !    #####################   ##################################',
      '    ###                  ######   ##################################',
      '                         ######   ##########ìììììì##################',
      '                         ######   ########                          ',
      '                                  ##ÌÌÌÌÌÌ                          ',
      '                                  ##vvvvvv           ô              ',
      '                                                                    ',
      ' ?   n                                    F                         ',
      '############################################                    ####',
      '############################################^^^^^^^^^^^^^^^^^^^^####',
      '##################################################{{{{{{{{{{{{{{####',
      '##################################################ÌÌÌÌÌÌÌÌÌÌÌÌÌÌ####',
    ],
  ],
}
