import type { Prelude } from './types'

/**
 * Kathmandu dualı bayrak geçidi: üç renkli ışınlanma kapısı (1 mavi, 2 kırmızı, 3 sarı; noktalar renk körü için sayıyı gösterir).
 * Beş renkli dua bayrağı gökten toprağa dizilir (mavi gök, beyaz hava, kırmızı ateş, yeşil su, sarı toprak): dua gökten toprağa iner,
 * doğru kapı sonuncusu, sarı. Mavi ve kırmızı kapı yan odalara açılır (geri dönülür): kırmızı odada basamaklarla çıkılan tepede nazar
 * boncuğu. Sarı kapı duvarın ardındaki yola, oklu bacaya ve meydan kapısına açılır.
 */
export const prelude: Prelude = {
  medal: 55,
  hints: [
    'Dua bayrağı geçidi: beş renk gökten toprağa dizilir, kapılar da öyle: mavi gök, kırmızı ateş, sarı toprak. Dua gökten toprağa iner, sonuncunun kapısından gir. Yanlış kapı seni bir odaya atar, geri yürürsün.',
    'Mavi oda: gökyüzü boştur, burası da. Bir yak gelmiş, otlayacak ot bulamayıp geri dönmüş.',
    'Kırmızı oda: ateşin yanında ısındın mı? Sağdaki basamaklardan çık, tepede bir göz parlıyor.',
  ],
  hintsEn: [
    'The prayer-flag passage: five colours run from sky to earth, and so do the doors: blue sky, red fire, yellow earth. A prayer falls from sky to earth, so enter through the last colour. A wrong door drops you in a room; just walk back.',
    'The blue room: the sky is empty, and so is this room. A yak came by, found no grass and went back.',
    'The red room: warm by the fire? Climb the steps on the right, an eye is glowing at the top.',
  ],
  npcs: [{ name: 'Bayrakçı Tenzing Amca', look: 'eo4bsGbu', text: 'Namaste. Dua bayrağı beş rengi gökten toprağa sayar: mavi, beyaz, kırmızı, yeşil, sarı. Burada üç kapı var, rengi dikkatle seç: duanın bittiği yer topraktır. Kırmızı odada yukarıda bir göz parlar; bakmak istersen basamakları çık.' }],
  npcsEn: [{ name: 'Tenzing the Flag Keeper', text: 'Namaste. A prayer flag counts its five colours from sky to earth: blue, white, red, green, yellow. There are three doors here, so choose the colour with care: the prayer ends on the earth. In the red room an eye glows high up; climb the steps if you wish to look.' }],
  chunks: [
    [
      '                   ########################                             ',
      '                   ########################                             ',
      '                   ########################                             ',
      '                   ########################                             ',
      '                   ########################                             ',
      '                   ########################                             ',
      '                   ########################                             ',
      '                   ########################                             ',
      '                   #############          #                             ',
      '                   #############          #                   ^^        ',
      '                   #############          #         ####   ########     ',
      '                   #############          #         ####   ########     ',
      '                   #############          #         ###>   ########     ',
      '                   #############         !#         ####   ########     ',
      '                   #############         =#         ####   ########     ',
      '                   #############          #         ####   ########     ',
      '                   ##         ##       == #                ########     ',
      '                   ##         ##          #                ########     ',
      '                   ##         ##     ==   #                ########     ',
      ' ? n     1  2  3 b ##   1  ?  ## ? 2      #  3 F           ######## ^^  ',
      '#################################################XX#####################',
      '#################################################^^#####################',
      '########################################################################',
      '########################################################################',
    ],
  ],
}
