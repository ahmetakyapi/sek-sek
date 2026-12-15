import type { Prelude } from './types'

/**
 * Temple Street gece pazarı: tezgâhların üstündeki neon tabelalar ritimle yanıp söner (ritim blokları { }): 1,6 sn'de bir
 * kırmızılar söner, maviler yanar, sönmeden önce titrer. Zamanlama bulmacası:
 *  1. Kuru kanalın üstünde üç neon (öğretir): düşen sığ kanaldan yürüyüp çıkar.
 *  2. Dikenli kanalın üstünde üç neon: yanmakta olana zıpla, ötekinin yanacağı anı bekle, titreyince geç.
 *  3. Pazarın sonunda iki kule arası baca: üst üste zıplayıp duvardan duvara çık; nazar boncuğu sol kulenin damında
 *     (bacanın tepesinden sağa değil sola sek). Sağ kulenin damından inilir.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Temple Street: neon tabelalar sırayla yanar, sönmeden önce titrer. Yanana zıpla, öbürü yanınca hemen geç; sonunda iki kule arasında duvardan duvara sek.'],
  hintsEn: ['Temple Street: the neon signs light up in turn and flicker before they go out. Jump onto the lit one and cross the moment the next one lights; at the end, bounce wall to wall between the two towers.'],
  npcs: [{ name: 'Tabelacı Ah Keung', look: 'amca', text: 'Neonu elle bükerim, camı ateşte eğerim; bu tabelaların yarısı benim işim. Ritmi say: bir, iki, titreme, geç. Bacanın tepesinde herkes sağa atlar, sen bir kere sola bak.' }],
  npcsEn: [{ name: 'Ah Keung the Sign Maker', text: 'I bend neon by hand and curve the glass in a flame; half these signs are my work. Count the beat: one, two, flicker, go. At the top of the chimney everyone jumps right; look left just once.' }],
  chunks: [
    [
      '                                                                      ',
      '                                                                      ',
      '                                                                      ',
      '                                                !                     ',
      '                                               ####                   ',
      '                                               ####   ########        ',
      '                                               ####   ########        ',
      '                                               ####   ########        ',
      '                                               ####   ########        ',
      '                                               ####   ########        ',
      '                                               ####   ########        ',
      '                                               ####   ########        ',
      '                                               ####   ########        ',
      '                                               ####   ########        ',
      '                                               ####   ########        ',
      '                                               ####   ########        ',
      '                                               ####   ########        ',
      '                                                      ########        ',
      '         {{  }}  {{          }}  {{  }}               ########        ',
      ' ? n                                       F          ########        ',
      '########            ########            ##############################',
      '############################^^^^^^^^^^^^##############################',
      '######################################################################',
      '######################################################################',
    ],
  ],
}
