import type { Prelude } from './types'

/**
 * Agra meydan yolu: Tac'ın önündeki uzun havuz. İki ayna çarpışır: eksen sağı sola, ışıklı kapı (`à`) yukarıyı aşağıya çevirir.
 * Dört köşede dört nilüfer; kapıdan tek sayıda geçen tavandadır, çift sayıda geçen yerde. Girip geri çıkmak da bir geçiştir.
 * Nazar boncuğu sol duvardaki nişte, sağdaki çıkış koridorunun aynadaki karşılığında.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Uzun Havuz: Işıklı kapıdan her geçiş seni ters çevirir. Girip geri çıkmak da bir geçiştir.'],
  hintsEn: ['The Long Pool: Every pass through a glowing doorway turns you over. Stepping in and back out counts too.'],
  npcs: [{ name: 'Bahçıvan Suresh', look: 'eg5hsC', text: 'Bu bahçede sağda ne varsa solda da vardır: ağacın, yolun, havuzun ikizi var. Sağ duvarda bir koridor görürsen, soldaki duvara da bir bak derim.' }],
  npcsEn: [{ name: 'Suresh the Gardener', text: 'Whatever this garden has on the right, it has on the left: every tree, path and pool has a twin. If you see a corridor in the right wall, I would take a look at the left wall too.' }],
  chunks: [
    [
      '##########################################          ',
      '##########################################          ',
      '##########################################          ',
      '##########################################          ',
      '##########################################          ',
      '##########################################          ',
      '##########################################          ',
      '##########################################          ',
      '##########################################          ',
      '##########################################          ',
      '######!%%%; ĩ ######### ĩ     Ĭ  à                  ',
      '######%%%%;   #########       Ĭ  à                  ',
      '##########;   à  ;;;  à    ;##############          ',
      '##########;   à  ;;;  à    ;##############          ',
      '##########;   à  ;;;  à    ;##############          ',
      '##########;   à  ;ĭ;  à    ;##################      ',
      '##########;   à  ;;;  à    ;##################      ',
      '              à  ;;;  à    ;##################      ',
      '              à  ;;;  à    ;########################',
      '  ?  n      ĩ à  ;;;  à ĩ  ;########################',
      '###############^^^^^^^##############################',
      '####################################################',
      '####################################################',
      '####################################################',
    ],
  ],
}
