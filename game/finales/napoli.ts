import type { Prelude } from './types'

/**
 * Galleria Umberto I: cam kubbenin renkli camları iki takım ritim taşıdır ve sütunların devrileceği yolda asılı durur.
 * Uzun sütun yalnız önündeki cam sönükken devrilir (yanıkken cama çarpıp geri gelir) ve köprü olarak kalır. Kısa sütun yetişmez: onun camı
 * sönünce vurulur, iki saniyelik köprünün ucundan atlanırken aynı takımın basamağı yeniden yanmıştır.
 * Nazar boncuğu iki sütun arasındaki kuyunun solunda, mozaik zeminin altındaki karanlık geçittedir.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: [
    'Galleria Umberto: Kubbenin camları sırayla yanar. Yanan cam sütunun yolunu keser: önündeki cam sönünce sütuna dash at.',
    'Mozaik Zemin: Bu sütun kısa, karşıya yetmez. Camı söner sönmez devir ve ucuna koş; sen varana dek aynı renkteki basamak yanar.',
  ],
  hintsEn: [
    'Galleria Umberto: The panes of the dome light up in turn. A lit pane blocks the path of the column: dash into it when the pane in front goes dark.',
    'The Mosaic Floor: This column is short and does not reach across. Topple it as soon as its pane goes dark and run to the tip; by then the step of the same colour will be lit.',
  ],
  npcs: [{ name: 'Camcı Filomena', look: 'ko2osB', text: 'Galleria 1890’ların başında açıldı; demir ile camın altında bütün şehir dolaşır. Herkes başını kaldırıp kubbeye bakar. Ben yerdeki burçlara bakarım: zemindeki kuyuya inen, mozaiğin altında ona bakan mavi bir göz bulur.' }],
  npcsEn: [{ name: 'Filomena the Glazier', text: 'The Galleria opened in the early 1890s, and the whole city strolls beneath its iron and glass. Everyone looks up at the dome. I look at the zodiac on the floor: whoever climbs down the well in it finds a blue eye watching from beneath the mosaic.' }],
  chunks: [
    [
      '                                                       ###          ',
      '                                                       ###          ',
      '                                                       ###          ',
      '                                                       ###          ',
      '                                                       ###          ',
      '                                                       ###          ',
      '                                                       ###          ',
      '                                                       ###          ',
      '                                                       ###          ',
      '            þ                                          ###          ',
      '            þ                                          ###          ',
      '            þ                                          ###          ',
      '            þ                      þ }}                ###   ###    ',
      '            þ  {{                  þ                   ###   ###    ',
      '            þ                      þ                   ###   ###    ',
      '            þ                      þ                   ###   ###    ',
      '            þ     {{               þ                         ###    ',
      '            þ                      þ                         ###    ',
      '            þ                      þ                         ###    ',
      ' ?  n       þ           F ?        þ                         ###    ',
      '#############          ######   ####           }}   ################',
      '#############          #  %%%   ####                ################',
      '#############^^^^^^^^^^#! %%%   ####^^^^^^^^^^^^^^^^################',
      '####################################################################',
    ],
  ],
}
