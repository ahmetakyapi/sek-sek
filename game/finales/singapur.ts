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
  hints: ['Işık gösterisi: plaka perdelerin rengini çevirir. Sol plaka sol perdeyi açar ve çukurun taşlarını yakar; taşlardan geç, öteki plakaya basınca sağ perde açılır ama taşlar söner.'],
  hintsEn: ['The light show: a plate flips the colour of the curtains. The left plate opens the left curtain and lights the stones over the pit; cross them, and the plate on the far side opens the right curtain but puts the stones out.'],
  npcs: [{ name: 'Işıkçı Devi Teyze', look: 'ko5bsI', text: 'Spectra’yı ben yakarım: önce ışık, sonra su, en sonda ritim. Plakaya bir bas, sol perde açılır, taşlar yanar; aceleyle ikinci plakaya basma, önce taşlardan geç. Son bacada ok atar, onu say. Bacanın tepesinde herkes sağa çıkar; sen bir de sol köşeye bak.' }],
  npcsEn: [{ name: 'Devi the Light Technician', text: 'I light up Spectra: first the light, then the water, last the rhythm. Press the plate once and the left curtain opens and the stones light up; don’t rush to the second plate, cross the stones first. An arrow fires in the last shaft, so count it. At the top everyone climbs out to the right; take one look at the left corner.' }],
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
