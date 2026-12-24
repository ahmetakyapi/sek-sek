import type { Prelude } from './types'

/**
 * Oylum Höyük'ün kazı katmanları: höyük kat kat yerleşimdir; en üstte Roma, altında Tunç Çağı. Höyüğün sağ yanı kazı
 * siperiyle göğe dek kapalı: ileri yalnız katmanların içinden, çatlak kazı kabuklarından düşerek gidilir.
 *  1. Höyüğün tepesi: çatlak kabuğa bas, Roma katmanına düş. Plaka kırmızı tahta perdeyi açar (mavi taşları getirir).
 *     Perdenin ardındaki çatlak tabandan Tunç Çağı katmanının sarnıcına düşülür.
 *  2. Tunç Çağı katmanı: mavi taş duvar yolu keser. Önündeki plaka duvarı indirir ama kırmızı perdeyi getirir; ikinci plaka
 *     perdeyi açar, duvarı arkanda kaldırır. Her plakaya yeniden basılır: hiçbir durum kilitlemez. Höyüğün dibindeki
 *     tünelden kazı çukuruna, oradan meydana çıkılır.
 * Nazar boncuğu Roma katmanının sol ucunda, inişin hemen arkasındaki karanlık odada (Arkeolog Ümran: "düşünce önce arkana bak").
 */
export const prelude: Prelude = {
  medal: 60,
  hints: [
    'Oylum Höyük: katmanlara yukarıdan inilir. Çatlak kazı kabuğuna bas, alttaki katmana düş.',
    'Plakaya her basış kırmızı tahta perdeleri ve mavi taşları birden çevirir. Perde yolunu keserse bas.',
    'Mavi duvarın önündeki plaka duvarı indirir ama kırmızı perdeyi getirir: arada ikinci plakaya bas.',
  ],
  hintsEn: [
    'Oylum Höyük: you go down into the layers from above. Step on the cracked dig crust and drop into the layer below.',
    'Every step on a plate swaps the red wooden screens and the blue stones at once. If a screen blocks you, press.',
    'The plate before the blue wall lowers it but brings back the red screen: press the second plate in between.',
  ],
  npcs: [{ name: 'Arkeolog Ümran', look: 'ko2CkBg', text: 'Oylum’u kat kat kazıyoruz evladım: her katman ayrı bir çağ, en altta binlerce yıllık evler. Çatlak kabuğa basınca bir alt çağa düşersin. Düşünce hemen ileri koşma, önce arkana bak: karanlık bir odada bir göz parlar.' }],
  npcsEn: [{ name: 'Ümran the Archaeologist', text: 'We dig Oylum layer by layer, my child: every layer is a different age, and at the bottom lie houses thousands of years old. Step on the cracked crust and you drop into an older age. When you land, don’t rush ahead; look behind you first: an eye glints in a dark room.' }],
  chunks: [
    [
      '                                                         ##       ',
      '                                                         ##       ',
      '                                                         ##       ',
      '                                                         ##       ',
      '                                                         ##       ',
      '                                                         ##       ',
      '                                                         ##       ',
      '                                                         ##       ',
      '                                                         ##       ',
      '                                                         ##       ',
      '                                                         ##       ',
      '                     F                                   ##       ',
      '                   ########XXX#############################       ',
      '                   #   %             [             ########       ',
      '                #### ! %             [             ########       ',
      '                #######%         ? _ [             ########       ',
      '             ##############################XXX#############       ',
      '             ##################                   ]    [ ##       ',
      '          #####################                   ]    [ ##       ',
      ' ?  n     #####################                   ]    [ ##       ',
      '###############################                   ]    [ %%   ####',
      '###############################   F ?           _ ]  _ [ %%   ####',
      '##########################################WWWWW###################',
      '##################################################################',
    ],
  ],
}
