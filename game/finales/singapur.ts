import type { Prelude } from './types'

/**
 * Marina Bay ışık gösterisi: düğme ve renkli perdeler. Plakaya basınca perdelerin rengi döner: `[` perdeler plaka ikinci kez
 * basılana dek açılır, `]` perdeler yanar ve taşlar katılaşır; her basışta iki renk yer değiştirir.
 *  1. Öğretici baca: sol bloğun tepesinde ilk plaka; basınca sol perde açılır (düğme sıfırdan başlar, `[` kapalıdır).
 *  2. Işıklı taşlar: perdenin ardında dikenli çukur, üstünde `]` taşlar; plaka basılıyken yanar, basılmadıysa boş. Karşı kıyıda
 *     ikinci plaka: basınca taşlar söner (geri dönülmez) ve sağ perde açılır.
 *  3. Son bacada ok atar; nazar boncuğu sol bloğun tepesinde (bacadan sağa değil sola bak).
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Işık gösterisi: her plaka ışıkların rengini değiştirir, çukurun taşları yalnız bir renkte yanar. Basmadan önce neyin söneceğine bak.'],
  hintsEn: ['The light show: every plate changes the colour of the lights, and the stones over the pit glow in only one. Before you press, look at what will go dark.'],
  npcs: [{ name: 'Işıkçı Devi Teyze', look: 'ko5bsI', text: 'Spectra’yı ben yakarım: önce ışık, sonra su, en sonda ritim. Bir renk yanarken öbürü uyur; ikisini birden yakabilene yirmi yıldır rastlamadım. Son bacada ok atar, onu say. Bacanın tepesinde herkes sağa çıkar; sen bir de sol köşeye bak.' }],
  npcsEn: [{ name: 'Devi the Light Technician', text: 'I light up Spectra: first the light, then the water, last the rhythm. While one colour glows the other sleeps; in twenty years I have never met anyone who lit both. An arrow fires in the last shaft, so count it. At the top everyone climbs out to the right; take one look at the left corner.' }],
  chunks: [
    [
      '                       [                             ]                  ',
      '                       [                             ]                  ',
      '                       [                             ]                  ',
      '                       [                             ]                  ',
      '                       [                             ]                  ',
      '                       [                             ]  !               ',
      '       _               [                             ]  ####            ',
      '       ###             [                             ]  ####   ######   ',
      '       ###   #####     [                             ]  ####   ######   ',
      '       ###   #####     [                             ]  ####   ######   ',
      '       ###   #####     [                             ]  ###>   ######   ',
      '       ###   #####     [                             ]  ####   ######   ',
      '       ###   #####     [                             ]  ####   ######   ',
      '       ###   #####     [                             ]  ####   ######   ',
      '       ###   #####     [                             ]  ####   ######   ',
      '       ###   #####     [                             ]  ####   ######   ',
      '             #####     [                             ]         ######   ',
      '             #####     [                             ]         ######   ',
      '             #####     [                             ]         ######   ',
      ' ?  n        #####     [  F                    F  _  ]         ######   ',
      '#############################  ]]   ]]   ]]  ###########################',
      '#############################^^^^^^^^^^^^^^^^###########################',
      '########################################################################',
      '########################################################################',
    ],
  ],
}
