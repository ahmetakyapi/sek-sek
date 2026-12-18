import type { Prelude } from './types'

/**
 * Su Kuklası Tiyatrosu: sahnenin önündeki sığ havuzda kuklalar ritimle belirir (`{` ve `}` taşları sırayla yanar, 1,6 sn'de bir yer değiştirir).
 *  1. Sığ havuzun üstünde beş ritim taşı: biri sönerken öbürü yanar, sönmeden önce yanıp söner; yanana zıpla.
 *  2. Havuzdan sonra iki yüksek taş (biri gözükürken öbürü sönük): ikincisinin üstünde nazar boncuğu.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Su Kuklası Tiyatrosu: havuzdaki kuklalar ritimle sahneye çıkar. Taşlar sırayla yanar: yanmakta olana değil, yanacak olana doğru zıpla. Sonunda iki yüksek taş var; üstteki nazar boncuğunu taşır.'],
  hintsEn: ['The Water Puppet Theatre: the puppets in the pool step onto the stage in rhythm. The stones light up in turn: do not jump to the one that is lit now, jump to the one that is about to light. Two high stones wait at the end; the upper one carries the evil eye bead.'],
  npcs: [{ name: 'Kukla Ustası Khoa', look: 'amca', text: 'Kuklalar sudan çıkar, ipleri suyun altındaki bambu çubuklarda. Her kukla bir vuruşta belirir: ben davulu çalarım, sen vuruşu say. Havuzu geçince yukarıda iki taş görürsün; üstteki, sahnenin gizli köşesidir.' }],
  npcsEn: [{ name: 'Puppeteer Khoa', text: 'The puppets rise from the water, their strings run to bamboo rods under the surface. Each puppet appears on a beat: I play the drum, you count the beat. Once you cross the pool you will see two stones above; the upper one is the secret corner of the stage.' }],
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
      ' ?  n    F     {{  }}  {{  }}  {{     F            ^  F   ',
      '#############                      #######################',
      '#############                      #######################',
      '##########################################################',
      '##########################################################',
    ],
  ],
}
