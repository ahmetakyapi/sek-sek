import type { Prelude } from './types'

/**
 * Fıskiyeler Meydanı: önce ağır, sonra hafif. Kapı ilk kulenin üstünde yolu keser ve geleni küçültür; küçük olan kuyunun ağzındaki ince
 * havada asılı kalır (nazar boncuğu oradaki kovukta). Kapıya ikinci kez dokunan büyük düşer, dipteki plaka perdeyi açar; sonra
 * ikinci fıskiyenin tepesindeki kapı küçültür ve iki ince hava katı karşı kıyıya taşır.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Fıskiyeler Meydanı: Kuyunun dibindeki plakaya ağır olan iner, karşı kıyıya hafif olan süzülür. Hangisi önce, sen düşün; kapıya kaç kez dokunduğunu say.'],
  hintsEn: ['Fountains Square: The heavy reach the plate at the bottom of the shaft, the light glide to the far side. Decide which comes first, and count how many times you touch the gate.'],
  npcs: [{ name: 'Fıskiyeci Vaqif', look: 'ey3vgKt', text: 'Akşam serinliğinde herkes bu meydana iner, çocuklar suyun ne zaman yükseleceğine bahse girer. Mavi boncuğu soruyorsan: kuyuda acele düşen onu görmez. Hafif kal, geldiğin duvara dön de bak.' }],
  npcsEn: [{ name: 'Vaqif of the Fountains', text: 'In the cool of the evening everyone comes down to this square, and children bet on when the water will rise. If you are asking about the blue bead: those who drop quickly down the shaft never see it. Stay light and look back at the wall you came from.' }],
  chunks: [
    [
      '           ò     #####     ò                  ò   ',
      '           ò     #####     ò                  ò   ',
      '           ò     #####     ò                  ò   ',
      '           ò     #####VVVVVò                  ò   ',
      '        VV ò     #####VV   ò                  ò   ',
      '        VV ò     #####VV   ò                  ò   ',
      '        VV ò     #####VV   ò                  ò   ',
      '        VV####   #####VV   ò VVVVVV           ò   ',
      '        VV#  ó   #####VV   ò                  ò   ',
      '        VV#! óVVV#####VV   ò                  ò   ',
      '        VV####   #####VV   ò                  ò   ',
      '        VV####   #####VV   ò        VVVVVV    ò   ',
      '        VV####   #####VV   ò                  ò   ',
      '        VV####   #####VV   ò                  ò   ',
      '        VV####       [VV   ò                ######',
      '        VV####       [VV   ò                ######',
      '        VV####       [VV   ò                ######',
      '        VV####      _[VV   ò                ######',
      '        VV###################               ######',
      ' ? n    VV###################               ######',
      '#############################               ######',
      '#############################               ######',
      '#############################^^^^^^^^^^^^^^^######',
      '##################################################',
    ],
  ],
}
