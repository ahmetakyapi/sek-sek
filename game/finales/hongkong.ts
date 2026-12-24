import type { Prelude } from './types'

/**
 * Temple Street gece pazarı: tezgâhların üstündeki neon tabelalar ritimle yanıp söner (ritim blokları { }): 1,6 sn'de bir
 * kırmızılar söner, maviler yanar, sönmeden önce titrer. Zamanlama bulmacası:
 *  1. Kuru kanalın üstünde üç neon (öğretir): düşen sığ kanaldan yürüyüp çıkar.
 *  2. Dikenli kanalın üstünde üç neon: yanmakta olana zıpla, titreyince öbürüne geç (takım değişirken havada ol).
 *  3. Neon merdiveni: dikenli çukurun üstünde her neon bir öncekinden bir karo yüksek; her basamakta titremeyi bekleyip
 *     yukarı zıpla, sondaki tezgâh damına çık.
 *  4. Pazarın sonunda iki kule arası baca, ortasında sol kuleden bir ok atar: okun arasında duvardan duvara çık; nazar
 *     boncuğu sol kulenin damında (bacanın tepesinden sağa değil sola sek). Sağ kulenin damından inilir.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Temple Street: neon tabelalar sırayla yanar, sönmeden önce titrer. Titreyince öbürüne zıpla; merdivende her neon bir öncekinden yüksek, sonunda bacadaki ok geçince duvardan duvara sek.'],
  hintsEn: ['Temple Street: the neon signs light up in turn and flicker before they go out. When one flickers, jump to the next; on the stairway each sign is higher than the last, and at the end bounce wall to wall in the shaft once the arrow has passed.'],
  npcs: [{ name: 'Tabelacı Ah Keung', look: 'eo3PsPg', text: 'Neonu elle bükerim, camı ateşte eğerim; bu tabelaların yarısı benim işim. Ritmi say: bir, iki, titreme, geç. Bacada bir ok atar, onu da say. Bacanın tepesinde herkes sağa atlar, sen bir kere sola bak.' }],
  npcsEn: [{ name: 'Ah Keung the Sign Maker', text: 'I bend neon by hand and curve the glass in a flame; half these signs are my work. Count the beat: one, two, flicker, go. An arrow fires in the shaft; count that too. At the top of the shaft everyone jumps right; look left just once.' }],
  chunks: [
    [
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                          !             ',
      '                                                         ####           ',
      '                                                         ####   ########',
      '                                                         ####   ########',
      '                                                         ####   ########',
      '                                                         ####   ########',
      '                                                         ####   ########',
      '                                                         ###>   ########',
      '                                                         ####   ########',
      '                                                         ####   ########',
      '                                                         ####   ########',
      '                                                         ####   ########',
      '                                                   ##### ####   ########',
      '                                               {{  ##### ####   ########',
      '                                           }}      #####        ########',
      '       {{  }}  {{      }}  {{  }}      {{          #####        ########',
      ' ? n                               F               #####        ########',
      '######            ####            ####             #####################',
      '######################^^^^^^^^^^^^####^^^^^^^^^^^^^#####################',
      '########################################################################',
      '########################################################################',
    ],
  ],
}
