import type { Prelude } from './types'

/**
 * Termal'in tarihi hamamı, üç oda: soğukluk, ılıklık, sıcaklık.
 *  Soğukluk: havuzun ortasındaki mermer duvar tavana dek çıkar, altı açıktır: havuza dal, duvarın altından yüzüp öbür yana çık.
 *  Ilıklık: kurnanın buharı (V) seni duvarın yükseğindeki kapıya taşır. Nazar boncuğu buharın solunda, mermer sekide: buharın
 *  tepesinde sola süzülen alır, buhara dönüp kapıdan geçer.
 *  Sıcaklık: göbek taşı üç karo yüksek. Duvarın dibindeki peştamal sandığını (p) taşa dek it, üstüne çık, taşa zıpla. Sandık
 *  yalnız sağa itilebilir (solu duvar): kapan yok.
 */
export const prelude: Prelude = {
  medal: 35, // ölçüldü: meydan yolu çözücüde 13,9 sn × 1,2 + boss 15 sn
  hints: ['Tarihi hamam: soğuklukta havuza dal, duvarın altından yüz. Ilıklıkta buhar seni yüksek kapıya taşır. Sıcaklıkta sandığı göbek taşına dek it, üstüne çık!'],
  hintsEn: ['The historic bathhouse: in the cold room dive into the pool and swim under the wall. In the warm room the steam carries you to the high doorway. In the hot room push the crate up to the navel stone and climb on!'],
  npcs: [
    {
      name: 'Natır Ruhsar Hanım',
      look: 'teyze',
      text: 'Otuz yıldır bu hamamda kurna başındayım, peştamalı ben dağıtırım! Soğukluğun duvarı suya dek iner ama altı açıktır. Ilıklıkta buhara binince hemen kapıya süzülme; solda, mermer sekide bir göz parlıyor.',
    },
  ],
  npcsEn: [
    {
      name: 'Ruhsar Hanım the Bath Attendant',
      text: 'For thirty years I have stood by the basins of this bathhouse, and I am the one who hands out the bath wraps! The wall of the cold room reaches down into the water, but underneath it is open. In the warm room, once the steam lifts you, do not glide straight to the doorway; on the left, an eye is shining on the marble ledge.',
    },
  ],
  chunks: [
    [
      '             ##           ##                                    ',
      '             ##           ##                                    ',
      '             ##           ##                                    ',
      '             ##           ##                                    ',
      '             ##           ##                                    ',
      '             ##           ##                                    ',
      '             ##           ##                                    ',
      '             ##                                                 ',
      '             ##                                                 ',
      '             ##       VVV                                       ',
      '             ##  !    VVV                                       ',
      '             ## ##### VVV                                       ',
      '             ##       VVV ##                                    ',
      '             ##       VVV ##                                    ',
      '             ##       VVV ##                                    ',
      '             ##       VVV ##                                    ',
      '             ##       VVV ##                                    ',
      '             ##       VVV ##      #######                       ',
      '             ##       VVV ##      #########                     ',
      ' ?  n        ##       VVV ##p     #########                     ',
      '##########WWW##WWW##############################################',
      '##########WWWWWWWW##############################################',
      '##########WWWWWWWW##############################################',
      '################################################################',
    ],
  ],
}
