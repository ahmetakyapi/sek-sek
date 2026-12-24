import type { Prelude } from './types'

/**
 * Tuz Mağarası'nın galerileri: tuz bandı, raylı vagon ve düğme sırası.
 *  1. Galeriye karanlık ağızdan girilir. Sağa akan tuz bandı atlayışı uzatır, üç karoluk dikenli çukur aşılır; sola akan
 *     kısa bandın üstünden iki karoluk çukura atlanır. Raylı vagon (yatay platform) dikenli kuyunun üstünde gidip gelir.
 *  2. Bayrak, sonra düğme: kırmızı tuz kapısı ([) düğmeye basılmamışken katı, lacivert köprü (]) basılınca katı. İlk düğme
 *     kapıyı indirir, köprüyü getirir. Köprüden geçilir.
 * Nazar boncuğu: çıkış ağzının önündeki ikinci düğmeye basınca kırmızı tuz basamakları geri gelir; dönüp basamaklardan
 * çıkan, tavanın dibindeki gözü alır (Zarife Nine: "son düğmeden sonra arkana bak").
 */
export const prelude: Prelude = {
  medal: 45,
  hints: [
    'Tuz galerisi: bant seni taşır, bantla atlarsan uzağa gidersin. Vagon kuyunun üstünde gidip gelir: yanaşınca bin.',
    'Düğmeye bas: kırmızı tuz kapısı iner, lacivert köprü gelir. Her basış ikisini birden çevirir.',
  ],
  hintsEn: [
    'The salt gallery: the belt carries you, and jumping with the belt takes you further. The cart rolls back and forth over the pit: board it when it comes close.',
    'Press the button: the red salt gate drops and the dark blue bridge appears. Every press swaps the two.',
  ],
  npcs: [
    {
      name: 'Galeri Bekçisi Zarife Nine',
      look: 'ky3ywJ',
      text: 'Bu galerilerde tuzu binlerce yıldır kazarlar kuzum; bant taşır, vagon götürür. Düğmeler kırmızıyla laciverdi çevirir. Çıkışın önündeki son düğmeye basınca arkana bak: kırmızı basamaklar geri gelir, tavanın dibinde bir göz parlar.',
    },
  ],
  npcsEn: [
    {
      name: 'Granny Zarife the Gallery Keeper',
      text: 'They have dug salt in these galleries for thousands of years, dear; the belt carries it and the cart takes it away. The buttons swap the red and the dark blue. When you press the last button by the way out, look behind you: the red steps come back, and an eye glints up under the ceiling.',
    },
  ],
  chunks: [
    [
      '      ##############################################################    ',
      '      ##############################################################    ',
      '      ##############################################################    ',
      '      ##############################################################    ',
      '      ##############################################################    ',
      '      ##############################################################    ',
      '      ##############################################################    ',
      '      ##############################################################    ',
      '      ##############################################################    ',
      '      ##############################################################    ',
      '      ##############################################################    ',
      '      ##                                             [[             ##  ',
      '      ##                                             [[             ##  ',
      '      ##                                             [[             ##  ',
      '      ##                                             [[             ##  ',
      '      ##                                             [[     !       ##  ',
      '      ##                                             [[     [[      ##  ',
      '      ##                                             [[             ##  ',
      '      %%                                             [[        [[   %%  ',
      ' ?  n %%                                       F ? _ [[        [[ _ %%  ',
      '##########77777777   ####88888  ###MMM       ##########]]]]]############',
      '##################^^^#########^^###          ###########################',
      '###################################^^^^^^^^^^##########^^^^^############',
      '########################################################################',
    ],
  ],
}
