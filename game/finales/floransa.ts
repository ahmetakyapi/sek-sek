import type { Prelude } from './types'

/**
 * Scoppio del Carro: Paskalya sabahı Duomo meydanında ökçeli araba (Brindellone) ve güvercin (Colombina) geleneği.
 *  1. Sığ olmayan dikenli çukurun üstünde öküz arabası var: bin, sefer seni karşıya taşır.
 *  2. İkinci çukurun üstünde güvercinin teli (uçurtma ipi): asıl, tel seni karşı kıyıya taşır.
 *  3. Saklı nazar boncuğu başlangıçtaki basamaklı taşların tepesinde.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Scoppio del Carro: öküz arabası seni dikenli çukurun karşısına taşır, bin ve bekle. İkinci çukurda güvercinin teline zıpla: asıl, tel taşır.'],
  hintsEn: ['Scoppio del Carro: the ox cart carries you over the spiky pit; hop on and wait. At the second pit, jump for the dove’s wire: hang on, it carries you.'],
  npcs: [{ name: 'Arabacı Enzo', look: 'eo3ksD', text: 'Paskalya sabahı araba Duomo’nun önüne çekilir, yapma güvercin telden uçar, ateş gösterisi başlar. Güvercin güzel uçarsa yıl da güzel geçer derler. Nazar boncuğu mu? Başlangıçtaki basamaklı taşlara bak: yukarı çık, boncuk orada.' }],
  npcsEn: [{ name: 'Enzo the Carter', text: 'On Easter morning the cart is drawn up before the Duomo, the mechanical dove flies along the wire and the fireworks begin. They say a good flight means a good year. The evil eye bead? Look at the stepped ledges at the start: climb up, it waits there.' }],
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
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                 !                                                    ',
      '                ==                                                    ',
      '                                                                      ',
      '             ==                                                       ',
      '                                                                      ',
      '          ==                                       | ü            |   ',
      '                                                                      ',
      ' ?  n    F           |///              |F                             ',
      '######################                 ###############           #####',
      '######################                 ###############           #####',
      '######################^^^^^^^^^^^^^^^^^###############^^^^^^^^^^^#####',
      '######################################################################',
    ],
  ],
}
