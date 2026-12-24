import type { Prelude } from './types'

/**
 * Dubai meydan yolu: dans eden çeşmeler. Havuzun üstünde altı ritim taşı sırayla çıkar ve kaybolur ({ ve } iki takım, 1,6 sn'de bir değişir);
 * dikenli havuzu aşmak için taşlar kaybolmadan hemen önce (yanıp sönerken) bir sonrakine zıplanır, çeşmenin ritmi sayılır.
 * Nazar boncuğu ortadaki taşın üstünde havada asılı: o taşta dururken zıplayıp alınır, sonra bir sonraki taşa devam edilir.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Dans eden çeşmeler: havuzun taşları sırayla çıkar ve kaybolur. Yanıp sönen taş kaybolmak üzeredir; öbür takımın taşı belirirken zıpla, havuzun dikenlerine düşme.'],
  hintsEn: ['The dancing fountains: the stones in the pool appear and vanish in turn. A blinking stone is about to vanish; jump as the other set appears, and do not fall onto the spikes below.'],
  npcs: [{ name: 'Çeşmeci Jumaa', look: 'ey5tgLu', text: 'Çeşmenin ritmini on yıldır sayarım: bir takım yanar, öbürü söner. Sondan ikinci taşta durup yukarı bak, ışığın içinde bir göz parlıyor; ama taş sönmeden önce yoluna devam et.' }],
  npcsEn: [{ name: 'Jumaa the Fountain Keeper', text: 'I have counted the fountain’s rhythm for ten years: one set lights up, the other goes dark. Stand on the last stone but one and look up, an eye is shining in the light; but carry on before the stone goes dark.' }],
  chunks: [
    [
      '                                                                ',
      '                                                                ',
      '                                                                ',
      '                                                                ',
      '                                                                ',
      '                                                                ',
      '                                                                ',
      '                                                                ',
      '                                                                ',
      '                                                                ',
      '                                                                ',
      '                                                                ',
      '                                                                ',
      '                                                                ',
      '                                                                ',
      '                               !                                ',
      '                              ==                                ',
      '                                                                ',
      '          {{   }}   {{   }}   {{   }}                           ',
      '  ?  n                                       F    ^       ^^    ',
      '########                                 #######################',
      '########                                 #######################',
      '########^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#######################',
      '################################################################',
    ],
  ],
}
