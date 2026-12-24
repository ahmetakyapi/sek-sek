import type { Prelude } from './types'

/**
 * Habana Vieja'nın panjurlu sokağı: zil plakası (`_`) basılınca renkli bloklar yer değiştirir (`[` söner, `]` dolar ya da
 * tersi). Yolu önce göğe dek çıkan `[` panjur duvarı kapatır: ilk plakaya basınca açılır, ama bu kez `]` panjur duvarı ve
 * `]` basamaklar dolar. İkinci plaka duvarı açar, basamakları da söndürür. Nazar boncuğu basamakların tepesinde: ikinci
 * plakaya basmadan önce çıkan alır (basan yeniden basıp basamakları geri getirir). Kolay: yalnız yürü ve zıpla.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Eski evin panjurları: zil plakasına basınca kapalı panjurlar açılır, açıklar kapanır. Önündeki duvar hangi plakayla açılır, bak.'],
  hintsEn: ['The old house’s shutters: step on the doorbell plate and the closed shutters open while the open ones close. Look at which plate opens the wall ahead.'],
  npcs: [{ name: 'Komşu Ileana', look: 'ko3bcL', text: 'Bu sokakta her kapının bir zili var; birine basınca bir panjur açılır, öbürü kapanır. İkinci zile basmadan önce basamaklardan yukarı çık: mavi parıltı tepede.' }],
  npcsEn: [{ name: 'Ileana the Neighbour', text: 'Every door on this street has a bell; ring one and a shutter opens while another closes. Before you ring the second bell, climb the steps: the blue glint is at the top.' }],
  chunks: [
    [
      '                  [                 ]                                   ',
      '                  [                 ]                                   ',
      '                  [                 ]                                   ',
      '                  [                 ]                                   ',
      '                  [                 ]                                   ',
      '                  [                 ]                                   ',
      '                  [                 ]                                   ',
      '                  [                 ]                                   ',
      '                  [                 ]                                   ',
      '                  [                 ]                                   ',
      '                  [                 ]                                   ',
      '                  [                 ]                                   ',
      '                  [                 ]                                   ',
      '                  [                 ]                                   ',
      '                  [          !      ]                                   ',
      '                  [         ]]]     ]                                   ',
      '                  [                 ]                                   ',
      '                  [     ]]]         ]                                   ',
      '                  [                 ]                                   ',
      '   ?   n   _      [             _   ]   F                               ',
      '########################################################################',
      '########################################################################',
      '########################################################################',
      '########################################################################',
    ],
  ],
}
