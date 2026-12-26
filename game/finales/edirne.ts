import type { Prelude } from './types'

/**
 * Kırkpınar er meydanı: itilen sandık burada tanışılır. Önce tribünden meydana inilir, sandık duvara kadar itilir,
 * üstünden rafa çıkılır. Sonra ikinci sandık tahta iskelenin ucundan aşağı düşürülür, inilip karşı duvara sürülür.
 * Kilit yok: ters yöne itilen sandık tribünün ya da iskelenin altındaki suya düşer ve ilk yerine döner; iskelenin
 * altındaki basamak oyuncuyu yine yukarı çıkarır. Nazar boncuğu ikinci sandığın tam üstündeki rafta: sandık
 * düşürülmeden önce üstüne çıkılıp alınır (düşürüldüyse suya itilip geri getirilir).
 */
export const prelude: Prelude = {
  medal: 45,
  hints: [
    'Sandığı yürüyerek it, duvara dayanınca üstüne çıkıp zıpla. Ters giderse sola, suya it: yerine döner.',
    'Sandığı iskelenin ucundan aşağı it, inip soluna geç, karşı duvara kadar sür. Çıkmak için iskelenin altındaki taştan zıpla.',
  ],
  hintsEn: [
    'Walk into the crate to push it, and when it meets the wall, climb on and jump. If it goes wrong, push it left into the water to reset it.',
    'Push the crate off the scaffold, drop down, get to its left and slide it to the far wall. To climb back up, jump from the stone under the scaffold.',
  ],
  npcs: [{ name: 'Pehlivan Recep', look: 'eo3bcDb', text: 'Kırkpınar’da 14. yüzyıldan beri güreş tutulur derler; kispetimiz manda derisindendir. Pehlivan yükünü iter ama aceleyle değil: sandığı iskeleden aşağı yuvarlamadan önce bir üstüne çık, başını kaldır da bak.' }],
  npcsEn: [{ name: 'Recep the Wrestler', text: 'They say men have wrestled at Kırkpınar since the 14th century; our kispet trousers are made of buffalo hide. A wrestler pushes his load, but never in a hurry: before you roll the crate off the scaffold, climb on top of it and look up.' }],
  chunks: [
    [
      '                               !                        ',
      '                              ===                       ',
      '                                                        ',
      '                    F  ?       p                        ',
      '                  ##########====      ######            ',
      '       #####      ##########          ######            ',
      ' ?  n #####   p   ###########         ######    l    k  ',
      '###########~#################~##########################',
      '###########~#################~##########################',
      '########################################################',
      '########################################################',
    ],
  ],
}
