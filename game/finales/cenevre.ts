import type { Prelude } from './types'

/**
 * Bilim Küresi (CERN): hızlandırıcı halkasında iki tur. İlk turda yük bacasından üst tünele çıkılır; mavi kapı yalnız oradadır ve
 * tünelin yolunu keser. Tünelin ağzındaki kırmızı kapının üstünden atlayan mavi kalır (değen geri dönüp maviyi yeniden alır): dikenli saçak onu iter (kırmızıyı çeker), çukurun
 * tavanı çeker, dibi kaldırır (kum saati ritim kalkanını açıkken dondurursa). Nazar boncuğu üst tünelin ağzının karşısındaki raftadır.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Bilim Küresi: Bir parçacık gibi iki tur atacaksın. Çıkışın tavanındaki taşların rengine bak, sana ters renk gerekir. O rengi veren kapı üst tünelde durur; tünelin ağzındaki ikinci kapının üstünden atla, rengini koru.'],
  hintsEn: ['The Globe of Science: You will run two laps, like a particle. Look at the colour of the stones above the exit; you need the opposite one. The gate that gives it is in the upper tunnel; jump over the second gate at the mouth of the tunnel and keep your colour.'],
  npcs: [{ name: 'Küre Rehberi Aurèle', look: 'genc', text: 'Bu ahşap küre 27 metre yüksekliğinde, Bilim ve Yenilik Küresi derler. Halkada herkes ileri bakar; üst tünelin ağzından çıkan biri karşısındaki rafa da baksın, orada mavi bir göz ona bakıyor olur.' }],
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
