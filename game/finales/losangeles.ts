import type { Prelude } from './types'

/**
 * Watts Kuleleri: bacanın katları mozaik nöbet taşı; duvardan her sekiş de bir zıplayıştır, katlar her sekişte yer değiştirir.
 * İlk kulede tek kat (kaç sekmeyle geçilir?), avluda iki takım taş, ikinci kulede ters çalışan iki kat: alttakinin üstünde durup sayıyı düzelt.
 * Nazar boncuğu ikinci kulenin alt katının solundaki oyukta: kata basıp soluklanan görür.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: [
    'Watts Kuleleri: Mozaik katlar her zıplayışında değişir, duvardan sekmek de sayılır. Kat dolu görünüyorsa bir kez fazla sek, çizgiye dönünce geç.',
    'İkinci Kule: Bu kez iki kat var ve ters çalışıyorlar. Alttakini geçince üstünde dur, yukarıdaki ne zaman açılır, oradan say.',
  ],
  hintsEn: [
    'Watts Towers: The mosaic floors swap every time you jump, and hopping off a wall counts too. If a floor looks solid, take one extra hop and pass when it turns to an outline.',
    'The Second Tower: This time there are two floors, and they work in opposite ways. Once past the lower one, stand on it and count when the upper one opens.',
  ],
  npcs: [{ name: 'Mozaikçi Lupita', look: 'ko4PsR', text: 'Bu kuleleri Simon Rodia adında bir işçi, otuz üç yılda tek başına kurdu. Kırık tabak, şişe dibi, deniz kabuğu; kimsenin istemediğini duvara koydu. İkinci kulenin ilk katında soluklanan, duvardaki oyukta mavi bir cam görür.' }],
  npcsEn: [{ name: 'Lupita the Mosaic Maker', text: 'A labourer named Simon Rodia built these towers alone, over thirty-three years. Broken plates, bottle bottoms, seashells: he put what nobody wanted into the walls. Whoever catches their breath on the first floor of the second tower sees blue glass in a hollow of the wall.' }],
  chunks: [
    [
      '         ##                                 ####               ',
      '         ##                                 ####               ',
      '         ##                                 ####               ',
      '         ##                                 ####               ',
      '         ##                                 ####               ',
      '         ##                                 ####   #####       ',
      '         ##                                 ####   #####       ',
      '         ##                                 ####   #####       ',
      '         ##   ##########                    ####   #####       ',
      '         ##   ##########                    ####ÉÉÉ#####       ',
      '         ##   ##########  éé                ####   #####       ',
      '         ##   ##########                    #  %   #####       ',
      '         ##ééé##########       ÉÉÉ          #! %   #####       ',
      '         ##   ##########                    ####ééé#####       ',
      '         ##   ##########             ##     ####   #####       ',
      '         ##   ##########             ##     ####   #####       ',
      '         ##   ##########             ##     ####   #####       ',
      '              ##########             ##            #####       ',
      '              ##########             ##            #####       ',
      ' ?  n         ##########             ## F ?        #####       ',
      '########################             ##########################',
      '########################             ##########################',
      '########################^^^^^^^^^^^^^##########################',
      '###############################################################',
    ],
  ],
}
