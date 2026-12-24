import type { Prelude } from './types'

/**
 * Taşkale'nin kaya ambarları: kayaya oyulmuş buğday ambarları, tavan göğe dek kaya.
 *  1. Dibek odası: buğdayı döven iki tokmak (Y) sırayla iner; titreyince bekle, kalkınca altından geç. Bayrak çıkışta.
 *  2. Ambar kapakları: plakaya her basış tahta kapakları ([) ve taş basamakları (]) birlikte çevirir. İlk plaka tahta kapağı
 *     açar, taş basamakları getirir: basamaklardan ambar sekisine çık. Sekide taş sürgü yolu keser: sürgünün önündeki plaka
 *     sürgüyü indirir ama basamakları da götürür. Sekinin ucundan in, son plaka son tahta kapağı açar.
 *     Ambarın dibinde yedek plaka var: kapak kapalıyken aşağıda kalan basamakları yeniden getirir (kilitlenme yok).
 * Nazar boncuğu ambarın tepesinde, tahta rafta: raf yalnız kapaklar kapalıyken durur. Sürgüyü indirdikten sonra sekinin
 * başından sola, rafa zıplayan alır (Ambar Bekçisi Medet: "sürgüyü açınca geriye, ambarın tepesine bak").
 */
export const prelude: Prelude = {
  medal: 45,
  hints: [
    'Taşkale ambarları: dibek tokmakları buğday döver. Tokmak titreyince dur, inip kalkınca altından geç.',
    'Ambar kapakları: plakaya her basış tahta kapakları ve taş basamakları birlikte çevirir. Kapak yolunu keserse bas, basamaklardan sekiye çık.',
    'Taş sürgü yolu keser: plakaya bas, sürgü iner ama basamaklar da gider. Sekinin ucundan in, son kapağı son plaka açar.',
  ],
  hintsEn: [
    'The Taşkale granaries: the mortar hammers pound the wheat. Stop when a hammer shakes, pass under it once it has come down and risen.',
    'The granary hatches: every step on a plate swaps the wooden hatches and the stone steps together. If a hatch blocks you, press, then climb the steps to the ledge.',
    'A stone bolt blocks the way: press the plate and the bolt drops, but the steps go too. Drop off the end of the ledge; the last plate opens the last hatch.',
  ],
  npcs: [{ name: 'Ambar Bekçisi Medet', look: 'eo4gsOm', text: 'Taşkale’de her ailenin kayada kendi ambarı vardır evladım; buğday yıllarca bozulmadan bekler. Kapakları plaka açar, basamakları plaka getirir. Sürgüyü açınca bir geriye, ambarın tepesine bak: tahta rafta bir göz parlar.' }],
  npcsEn: [{ name: 'Medet the Granary Keeper', text: 'In Taşkale every family has its own granary in the rock, my child; the wheat waits for years without spoiling. The plates open the hatches and bring the steps. Once you open the bolt, look back up to the top of the granary: an eye glints on the wooden shelf.' }],
  chunks: [
    [
      '      ###############################################################   ',
      '      ###############################################################   ',
      '      ###############################################################   ',
      '      ###############################################################   ',
      '      ###############################################################   ',
      '      ###############################################################   ',
      '      ###############################################################   ',
      '      ###################       [              ]                    [   ',
      '      ###################       [              ]                    [   ',
      '      ###################       [              ]                    [   ',
      '      ###################       [              ]                    [   ',
      '      ###################       [              ]                    [   ',
      '      ###################       [ !            ]                    [   ',
      '      ###################       [ [[[[[[       ]                    [   ',
      '      ###################       [          ? _ ]                    [   ',
      '            Y     Y             [         #####################     [   ',
      '                                [     ]]  #####################     [   ',
      '                                [         #####################     [   ',
      '                                [   ]]    #####################     [   ',
      ' ?  n                     F ?  _[        _#####################  _  [   ',
      '########################################################################',
      '########################################################################',
      '########################################################################',
      '########################################################################',
    ],
  ],
}
