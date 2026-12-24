import type { Prelude } from './types'

/**
 * San Telmo, Plaza Dorrego: pazar akşamı meydanda milonga kurulur. Meydanın parke pistleri (ş, vals pisti) tangonun üç
 * zamanlı akrabası vals criollo ile kayar: BİR-iki-üç sağa, BİR-iki-üç sola; üçüncü vuruşta kakma lambalar yanıp söner,
 * yön döner. Ana yolda hiç kullanılmayan mekanik: yalnız ritmi okuyup zıplanır.
 *  1. Öğretici pist güvenli zeminde (uçları düz taş): dur, pistin seni nasıl taşıdığını izle.
 *  2. Bayrak, sonra üç parke adası arasında iki dikenli aralık (3 karo): pist seni aralığa doğru taşırken zıpla (rüzgârını
 *     arkana al); karşı yöne zıplayan kısa düşer. Adalar 7 karo: bir ölçüde ~6,75 karo kayılır, yön dönmeden zıplanır.
 *  3. Antikacının basamaklı dükkânı: üstünden aşılır. Nazar boncuğu dükkânın arka yüzündeki karanlık kapı ağzında (%):
 *     dükkândan inince arkana bak (Bandoneoncu söyler).
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Plaza Dorrego’da milonga: parke pist vals ritmiyle bir sağa, bir sola kayar; üçüncü vuruşta lambalar yanıp söner, yön döner. Pist seni aralığa doğru taşırken zıpla.'],
  hintsEn: ['A milonga on Plaza Dorrego: the parquet floor glides right, then left, to the waltz beat; on the third beat the lamps flash and it turns. Jump while the floor carries you towards the gap.'],
  npcs: [{ name: 'Milonguera Graciela', look: 'ko2ucG', text: 'Pazar akşamları bu meydanda dans ederiz. Tangonun üç zamanlı kardeşi vals criollo’dur: bir-iki-üç! Pist hangi yöne kayıyorsa o yöne zıpla. Antikacının dükkânından inince arkana bak; kapının karanlığında mavi bir göz parlar.' }],
  npcsEn: [{ name: 'Graciela the Milonguera', text: 'On Sunday evenings we dance on this square. The three-beat sister of tango is the vals criollo: one-two-three! Jump the way the floor is gliding. When you come down from the antique shop, look behind you; a blue eye glints in the dark of its doorway.' }],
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
      '                                                                      ',
      '                                                                      ',
      '                                                            ######    ',
      '                                                            ######    ',
      '                                                         #########    ',
      '                                                         #########    ',
      '                                                      #######    %    ',
      ' ?  n                F                                ####### !  %    ',
      '#######şşşşşşşşşşşş######şşşşşşş   şşşşşşş   şşşşşşş##################',
      '################################^^^#######^^^#########################',
      '######################################################################',
      '######################################################################',
    ],
  ],
}
