import type { Prelude } from './types'

/**
 * Ahora vadisinin kayaları: Ağrı Dağı'nın Iğdır yüzünü yaran derin vadi. Rüzgâr şehir boyu arkadan eser (levels.ts `wind`),
 * vadinin dibinden sıcak hava (V) yükselir.
 *  1. Dibi düz zeminde termal kayaya taşır (öğretir). 2. Dikenli derenin üstündeki termalin tepesinde asılı kal, yana atla.
 *  3. Kaya kanadının altından dar boğaza gir, duvardan duvara sekerek yüksek kayaya çık. 4. Arkadan esen rüzgârla kayadan
 *     sütuna, sütundan vadinin ağzına atla.
 * Nazar boncuğu boğazın sol duvarındaki karanlık oyukta (%): sekerken sola sokulan bulur, oyuktan yeniden bacaya çıkılır.
 */
export const prelude: Prelude = {
  medal: 75, // ölçüldü: meydan yolu çözücüde 16,3 sn × 1,2 + boss 54 sn
  hints: ['Ahora Vadisi: sıcak havaya gir, seni yukarı taşır; tepede yana atla. Dar boğazda duvardan duvara sek. Rüzgâr arkandan eser, atlayışın uzar.'],
  hintsEn: ['The Ahora Valley: step into the warm air and it carries you up; jump sideways at the top. In the narrow gorge, bounce from wall to wall. The wind blows from behind, so your jumps go further.'],
  npcs: [
    {
      name: 'Çoban Vasfi',
      look: 'ey4xgOw',
      text: 'Ahora’nın dibinden sıcak hava yükselir, kartallar onunla süzülür. Boğazda duvardan duvara sekerken sol duvara iyi bak: taşın yüzünde karanlık bir oyuk var, içinde bir göz parlar.',
    },
  ],
  npcsEn: [
    {
      name: 'Vasfi the Shepherd',
      text: 'Warm air rises from the bottom of Ahora and the eagles glide on it. As you bounce from wall to wall in the gorge, look closely at the left wall: there is a dark hollow in the rock, and an eye glints inside.',
    },
  ],
  chunks: [
    [
      '                                   ###                              ',
      '                                   ###                              ',
      '                                   ###                              ',
      '                                   ###                              ',
      '                                   ###                              ',
      '                                   ###                              ',
      '                                   ###                              ',
      '                     VVV           ###                              ',
      '                     VVV           ###   #########                  ',
      '                     VVV  ######   ###   #########                  ',
      '                     VVV  ######   # %   #########    F             ',
      '                     VVV  ######   #!%   #########   ###            ',
      '          VVV        VVV  ######   ###   #########   ###            ',
      '          VVV        VVV  ######   ###   #########   ###            ',
      '          VVV######  VVV  ######   ###   #########   ###            ',
      '          VVV######  VVV  ######   ###   #########   ###            ',
      '          VVV######  VVV  ######   ###   #########   ###            ',
      '          VVV######  VVV  ######   ###   #########   ###            ',
      '          VVV######  VVV  ######         #########   ###            ',
      ' ?  n     VVV######  VVV  ######         #########   ###            ',
      '###################^^^^^^^########################^^^###^^^#########',
      '####################################################################',
      '####################################################################',
      '####################################################################',
    ],
  ],
}
