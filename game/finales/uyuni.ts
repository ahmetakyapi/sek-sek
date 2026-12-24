import type { Prelude } from './types'

/**
 * Ojos del Salar (tuz kabuğundaki gözler), Laguna Colorada'daki kuralın baş aşağı yansıması: tek yankı taşı hem ilerideki kapıyı hem
 * tavanda koşulan tuz ızgarasını açar. Az duran ızgara açılmadan sabit taşa varır ve kapıdan geçer; çok duran, ızgara ayağının altından
 * gidince yukarı, tavan arasına düşer. Orası ölüm değil ödüldür: nazar boncuğu oradadır, çıkışı yolun başına iner.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Ojos del Salar: Bir yankı iki kapı açar: yolun sonundakini ve tavanda bastığın ızgarayı. Izgaranın üstünde yakalanan yukarı düşer. Taşta ne kadar duracağını iyi hesapla.'],
  hintsEn: ['Ojos del Salar: One echo opens two gates: the door at the end and the grating you walk on along the ceiling. If you are still on the grating, you fall up. Work out how long to stand on the plate.'],
  npcs: [{ name: 'Tuz Kesici Eulogia', look: 'ky5qgGu', text: 'Tuzun bu deliklerine göz deriz, alttaki göl oradan nefes alır. Burada herkes acele etmeyi öğrenir. Ama ben mavi boncuğumu ağır davranana bıraktım: göz açıldığında hâlâ yoldaysan üzülme, yukarıya bak.' }],
  npcsEn: [{ name: 'Eulogia the Salt Cutter', text: 'We call these holes in the salt its eyes; the lake below breathes through them. Everyone learns to hurry here. But I left my blue bead for the slow ones: if you are still on the way when the eye opens, do not be sorry, look up.' }],
  chunks: [
    [
      '      ###############################         ',
      '      ###############################         ',
      '      ###############################         ',
      '      ###      à         !     ####           ',
      '      ###      à               ####           ',
      '      ###      à               ####           ',
      '      ###      à               ####           ',
      '      ###      à               ####           ',
      '      ###      à               ####           ',
      '      ###      à               ####           ',
      '      #####  #######ÁÁÁÁÁÁÁÁÁ######           ',
      '      #####  #######ÁÁÁÁÁÁÁÁÁ######           ',
      '      #####  #######ÁÁÁÁÁÁÁÁÁ######           ',
      '      ###          à          Á  à            ',
      '      ###          à          Á  à            ',
      '      ###          à          Á  à            ',
      '      ###          à          Á  à            ',
      '                   à          Á  à            ',
      '                   à          Á  à            ',
      ' ? n          F  á à          Á  à     ^^     ',
      '####################          Á   ############',
      '####################          Á   ############',
      '####################^^^^^^^^^^Á^^^############',
      '##############################################',
    ],
  ],
}
