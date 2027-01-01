import type { Prelude } from './types'

/**
 * Su Kuklası Tiyatrosu: sahnenin önündeki dikenli havuzda kuklalar ritimle belirir (`{` ve `}` taşları sırayla yanar, 1,6 sn'de bir yer değiştirir).
 *  1. Dikenli havuzun üstünde beş ritim taşı: biri sönerken öbürü yanar, sönmeden önce yanıp söner; yanana zıpla.
 *  2. Havuzdan sonra iki yüksek taş (biri gözükürken öbürü sönük): ikincisinin üstünde nazar boncuğu.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Su Kuklası Tiyatrosu: yanıp sönen taş kaybolmak üzeredir, öbürü belirirken ona zıpla; altı dikenli. Sondaki üst taş nazar boncuğunu taşır.'],
  hintsEn: ['The Water Puppet Theatre: a blinking stone is about to vanish, so jump to the other as it appears; spikes wait below. The upper stone at the end carries the evil eye bead.'],
  npcs: [{ name: 'Kukla Ustası Khoa', look: 'eo3osK', text: 'Kuklalar sudan çıkar, bambu çubukları suyun altında saklıdır. Taşlar da onlar gibi vuruşla belirir: ben çalarım, sen vuruşu say. Havuzu geçince yukarıda iki taş görürsün; üstteki, sahnenin gizli köşesidir.' }],
  npcsEn: [{ name: 'Puppeteer Khoa', text: 'The puppets rise from the water, their bamboo rods hidden under the surface. The stones appear on the beat just like them: I play, you count. Once you cross the pool you will see two stones above; the upper one is the secret corner of the stage.' }],
  chunks: [
    [
      '                                                          ',
      '                                                          ',
      '                                                          ',
      '                                                          ',
      '                                                          ',
      '                                                          ',
      '                                                          ',
      '                                                          ',
      '                                                          ',
      '                                                          ',
      '                                                          ',
      '                                                          ',
      '                                                          ',
      '                                                !         ',
      '                                               ====       ',
      '                                            }}            ',
      '                                                          ',
      '                                        {{                ',
      '                                                          ',
      ' ?  n    F     {{  }}  {{  }}  {{     F            ^      ',
      '#############                      #######################',
      '#############^^^^^^^^^^^^^^^^^^^^^^#######################',
      '##########################################################',
      '##########################################################',
    ],
  ],
}
