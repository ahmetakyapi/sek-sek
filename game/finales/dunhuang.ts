import type { Prelude } from './types'

/**
 * Ters pipa meydanı: dört telli çalgı dört çandır. Pano telin sırasını, taban ise hangi taşın tuttuğunu söyler: sıra bir ileri bir geri
 * gittiği için aynı çizgi iki yönden de hatırlanmalı. Yanlış taş öldürmez, mahzene indirir; basamaklardan başa dönülür.
 * Nazar boncuğu mahzenin öbür ucundadır: düşen hemen geri çıkmayıp ileri bakarsa görür.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Pipa Meydanı: Zıplayıp çanlara panodaki sırayla dokun, yanlış tel ezgiyi baştan başlatır. Bastığın taşların bazıları boya: parlayınca ezberle.'],
  hintsEn: ['Pipa Square: Jump to touch the bells in the board’s order; a wrong string starts the tune over. Some stones are only paint, so learn them while they glow.'],
  npcs: [{ name: 'Çalgıcı Ruoxi', look: 'kg2VsL', text: 'Şehrin ortasındaki heykel pipasını sırtının arkasında çalar; duvar resimlerindeki dansçıdan öğrenmiş. Yanlış basınca mahzene inersin, utanma. Hemen yukarı koşma da: mavi bir göz, karanlığın öbür ucunda seyirci bekliyor.' }],
  npcsEn: [{ name: 'Ruoxi the Musician', text: 'The statue in the middle of town plays her pipa behind her back; she learned it from a dancer in the wall paintings. If a wrong stone drops you into the cellar, do not be shy, and do not rush back up either: at the far end of the dark, a blue eye is waiting for an audience.' }],
  chunks: [
    [
      '                               ##            ',
      '                               ##            ',
      '                               ##            ',
      '                               ##            ',
      '                               ##            ',
      '                               ##            ',
      '                               ##            ',
      '                               ##            ',
      '                               ##            ',
      '                               ##            ',
      '       øøøø                    ##            ',
      '                               ##            ',
      '                               ŠŠ            ',
      '              ß  ß   ß   ß     ŠŠ            ',
      '                               ŠŠ            ',
      '         n                     ŠŠ            ',
      '      ######ÊÊêêÊÊêêÊÊêêÊÊêÊ######           ',
      '      ######                ######           ',
      '    ##########              ######           ',
      ' ?  ##########             !######F     ^    ',
      '#############################################',
      '#############################################',
      '#############################################',
      '#############################################',
    ],
  ],
}
