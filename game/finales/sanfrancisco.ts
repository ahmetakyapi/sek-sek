import type { Prelude } from './types'

/**
 * Golden Gate, sisli bir öğleden sonra: köprünün kalasları ritim blokudur ({ ve } iki takım, 1,6 sn'de bir yer değiştirir).
 * Sis düdüğü her öttüğünde sis bir takımı örter, öbürünü açar; gitmeden önce kalas yanıp söner. Ana yolda hiç kullanılmayan
 * mekanik: yol koşulmaz, ritim okunur.
 *  1. Köprü başının kuru oluğunda tek takım kalas ({): kalas varken üstünden geçilir; düşen oluğun dibinden çıkar (öğretir).
 *  2. Bayraktan sonra boğazın üstünde iki takım kalas yan yana ({ sonra }); yanıp sönen kalastan öbürüne atlanır, ortadaki
 *     köprü ayağında soluklanılır; altta ölümcül akıntı (sınar).
 *  3. Güney kulesinin kapı aralığından geçilir. Kulenin yanında askı halatı (L) sarkar: tırmanan kulenin tepesinde, sisin
 *     üstünde nazar boncuğunu bulur (Köprü Boyacısı Hank söyler).
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Golden Gate’te sis düdüğü her ötüşünde bir takım kalası örter, öbürünü açar. Yanıp sönen kalas kaybolur: öbürü belirirken üstüne zıpla.'],
  hintsEn: ['On the Golden Gate each foghorn blast hides one set of planks and reveals the other. A blinking plank is about to vanish: jump onto the other as it appears.'],
  npcs: [{ name: 'Köprü Boyacısı Hank', look: 'eg2fbQ', text: 'Bu köprünün boyası hiç bitmez: deniz havası pas yapar, biz de pas nerede baş gösterirse orayı boyarız. Rengine uluslararası turuncu derler. Güney kulesinin yanında bir askı halatı sarkar; ona tırmanan, kulenin tepesinde sisin üstünde mavi bir parıltı görür.' }],
  npcsEn: [{ name: 'Hank the Bridge Painter', text: 'The painting on this bridge never ends: the sea air brings rust, and wherever it shows up, we paint. They call its colour International Orange. A suspender rope hangs beside the south tower; climb it, and on top of the tower, above the fog, you will see a blue glint.' }],
  chunks: [
    [
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                              !       ',
      '                                                         L ######     ',
      '                                                         L ######     ',
      '                                                         L ######     ',
      '                                                         L ######     ',
      '                                                         L ######     ',
      '                                                         L ######     ',
      '                                                         L ######     ',
      '                                                         L ######     ',
      '                                                         L ######     ',
      '                                                         L ######     ',
      '                                                         L            ',
      '                                                                      ',
      ' ?  n                    F                                            ',
      '##############  {{{{  ########{{{  }}}  ##  {{{  }}}  ################',
      '##############        ########          ##            ################',
      '###############      #########~~~~~~~~~~##~~~~~~~~~~~~################',
      '##############################~~~~~~~~~~##~~~~~~~~~~~~################',
    ],
  ],
}
