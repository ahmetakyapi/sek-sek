import type { Prelude } from './types'

/**
 * Harbin meydan yolu: Buz Sarayı, üç blok. Galerideki blok AĞIRLIK olup teraziye düşer, çukurdaki yükselip YOL olur,
 * yoldaki onun üstünden kayıp dikende ADA olur. Yanlış sırayı bacadaki geri kurma taşı düzeltir. Nazar boncuğu son odanın sol duvarındaki oyukta.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Buz Sarayı: Üç blok, üç iş: ağırlık, yol, ada. Yükselen bloğa vurma, üstünden geçir.'],
  hintsEn: ['The Ice Palace: Three blocks, three jobs: a weight, a road, an island. Do not strike the one that rises; send another over it.'],
  npcs: [{ name: 'Buz Heykeltıraşı Zhiyuan', look: 'eo2wsP', text: 'Yaptığım her şey baharda nehre döner; o yüzden imza atmam, el sallarım. Son odada herkes sağa atlar. Ben sol duvara küçük bir oyuk bırakmıştım, bakan olursa sevinirim.' }],
  npcsEn: [{ name: 'Zhiyuan the Ice Sculptor', text: 'Everything I make goes back to the river in spring, so I do not sign it, I wave. In the last room everyone jumps to the right. I left a small hollow in the left wall; I would be glad if someone looked.' }],
  chunks: [
    [
      '#                       ################',
      '#                       ################',
      '#                       ################',
      '#                       ################',
      '#                       ################',
      '#                       ################',
      '#        Ō              ################',
      '#   #######             ################',
      '#   #######             ################',
      '# ō #######             ################',
      '#   #######             ################',
      '#   #######             ################',
      '#   #######     Ō       ################',
      '#   ####### #####Ō##### ################',
      '#   #######  #    ##### ################',
      '#   #######ëëÏëëëë#                     ',
      '#   ###############                     ',
      '    ###############                     ',
      '    ###########   %                     ',
      ' ? n########### ! %                     ',
      '###################^^^^^^^^^^^##########',
      '########################################',
      '########################################',
      '########################################',
    ],
  ],
}
