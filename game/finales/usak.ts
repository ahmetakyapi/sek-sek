import type { Prelude } from './types'

/**
 * Uşak halı tezgâhı: iki renk çözgü. Kırmızı çözgü ([) pedal kapalıyken, lacivert çözgü (]) pedal açıkken katıdır; her pedala
 * (plaka) basış ikisini birden çevirir. Tavan tezgâhın üst kirişidir (göğe dek katı).
 *  1. Kırmızı çözgü yolu keser: önündeki pedala bas, kırmızı iner, lacivert ilmek basamakları belirir, sol sedire çık.
 *     Çözgünün ardında yedek pedal var (basamaklar kaybolursa yeniden getirir; kilitlenme yok).
 *  2. Sol sedirin ucunda lacivert çözgü yolu keser: sedirdeki pedal laciverti indirir, kırmızı atkı köprüsünü getirir.
 *     Köprünün altında dikenli tarak. Köprüyü geç, sağ sedirde bayrak.
 * Nazar boncuğu köprünün üstünde, tavanın dibinde: sağ sedirdeki pedala basınca köprü kalkar, yerinin üstünde lacivert bir ilmek
 * belirir; ona atlayıp yukarı zıplayan alır (Dudu Nine: "köprünün yerine bak, tepede bir göz").
 */
export const prelude: Prelude = {
  medal: 50,
  hints: [
    'Halı tezgâhı: iki renk çözgü var, kırmızı ve lacivert. Pedala (plakaya) her basış birini indirir, öbürünü kaldırır. Kırmızı çözgü yolunu keserse bas.',
    'Lacivert çözgü yolunu keserse bu pedala bas: kırmızı atkı köprüsü gelir. Köprüden düşersen aşağıda dikenli tarak var.',
  ],
  hintsEn: [
    'The carpet loom: there are warp threads of two colours, red and dark blue. Every step on a treadle (plate) lowers one and raises the other. If the red warp blocks your way, press.',
    'If the dark blue warp blocks your way, press this treadle: the red weft bridge appears. Fall from the bridge and a spiked comb waits below.',
  ],
  npcs: [{ name: 'Dokumacı Dudu Nine', look: 'ky2ywH', text: 'Bu tezgâhta altmış yıldır halı dokurum kuzum. Çözgüyü bilmeyen motifi tutturamaz: pedal bir rengi indirir, öbürünü kaldırır. Köprüyü geçip son pedala basınca köprünün yerine bir bak; tepede bir göz sana bakıyor.' }],
  npcsEn: [{ name: 'Granny Dudu the Weaver', text: 'I have woven carpets on this loom for sixty years, dear. Whoever doesn’t know the warp can’t get the motif right: a treadle lowers one colour and raises the other. Once you cross the bridge and press the last treadle, look where the bridge was; up high an eye is looking at you.' }],
  chunks: [
    [
      '            ##################################################          ',
      '            ##################################################          ',
      '            ##################################################          ',
      '            ##################################################          ',
      '            ##################################################          ',
      '            ##################################################          ',
      '            ##################################################          ',
      '                    [[                 ]]                               ',
      '                    [[                 ]]    !                          ',
      '                    [[                 ]]                               ',
      '                    [[                 ]]                               ',
      '                    [[                 ]]                               ',
      '                    [[                 ]]    ]]                         ',
      '                    [[            _  ? ]]            _   F              ',
      '                    [[          #########[[[[[[[[##########             ',
      '                    [[          #########        ##########             ',
      '                    [[       ]] #########        ##########             ',
      '                    [[          #########        ##########             ',
      '                    [[    ]]    #########        ##########             ',
      ' ?  n           _   [[  _       #########        ##########             ',
      '#########################################        #######################',
      '#########################################        #######################',
      '#########################################^^^^^^^^#######################',
      '########################################################################',
    ],
  ],
}
