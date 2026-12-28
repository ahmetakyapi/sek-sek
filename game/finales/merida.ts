import type { Prelude } from './types'

/**
 * Mérida meydan yolu: yılan merdiveni. Yılan tapınağın basamaklarını dışarıdan çıkar, çatı kirişinin hemen altından geçer (sırtında kimse kalamaz) ve sağdan iner;
 * yolcu başa basıp kapıdan girer, ritim kapılarını ve bacayı geçip sağ sahanlıkta onu yakalar. Nazar boncuğu iç odanın sol duvarındaki oyukta.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Yılan Merdiveni: Başına bas, sonra onunla yarış. O dışarıdan dolaşır, sen tapınağın içinden; sağ sahanlıkta sırtına atla.'],
  hintsEn: ['The Serpent Stair: Step on its head, then race it. It goes round the outside, you go through the temple; jump on its back at the right-hand ledge.'],
  npcs: [{ name: 'Gökbilim Öğretmeni Itzel', look: 'ko4CcM', text: 'Chichén Itzá’da ekinoks günü gölge, basamaklardan bir yılan gibi iner. Bunu hesaplayanlar gökyüzünü defter gibi okurdu; öğrencilerim de öyle okusun isterim. İçerideki büyük odada acele etmeyen, sol duvardaki karanlık oyuğa baksın. Mavi bir şey bana hep göz kırpıyor.' }],
  npcsEn: [{ name: 'Itzel the Astronomy Teacher', text: 'At Chichén Itzá, on the day of the equinox, the shadow comes down the stairs like a serpent. The people who worked that out read the sky like a notebook, and I want my pupils to read it too. If you are not in a hurry in the great room inside, look into the dark hollow in the left wall. Something blue keeps winking at me.' }],
  chunks: [
    [
      '                       #########                                  ',
      '                       #########                                  ',
      '                       #########                                  ',
      '                       #########                                  ',
      '                       #########                                  ',
      '                       #########                                  ',
      '                       #########                                  ',
      '                       #########                                  ',
      '                      źźźźźźźźźźźźźźźźźźźźź                       ',
      '                      ź            ####   ź                       ',
      '                   źźźź###    ##   ####   źźźźź                   ',
      '                   ź######    ##   ####       ź                   ',
      '                   ź######    ##   ####       źźźźź        ##     ',
      '                źźźź######    ##   ####           ź        <#     ',
      '                ź######  %    ##   ####           źźźźźźź####     ',
      '                ź######! %    ##   ####                  ####     ',
      '             źźźź#########    ##   ####                  ####     ',
      '             ź############         ####^^^^^^^^^^^^^^^^^^####     ',
      '             ź    {    }           ##########################     ',
      ' ?  n        ź    {    }           ##########################     ',
      '########Źźźźźź####################################################',
      '##################################################################',
      '##################################################################',
      '##################################################################',
    ],
  ],
}
