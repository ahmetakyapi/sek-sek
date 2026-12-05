import type { Prelude } from './types'

/**
 * Kayaaltı tüf elma depoları: tüf kayaya oyulmuş serin depolar. Tavanlı koridorda üç kapı (tahta kapı [ ve kasa
 * duvarı ]) ve üç kapaklı çukur var; her plaka basışı bütün kapıları ve kapakları birden değiştirir.
 *  1. İlk depo öğretir: plakaya bas, tahta kapı açılır, elma kasaları belirir.
 *  2-3. İki bölmede ikişer plaka: kapıya varmadan tek sayıda basmak gerekir; birine bas, öbürünün üstünden atla
 *     (yanlış sayıda bastıysan bir plakaya yeniden bas: hiçbir durum kilitlemez).
 * Nazar boncuğu ilk deponun sol duvarındaki karanlık oyukta (%): elma kasaları (]) yalnız plakaya basınca belirir, onlardan çıkılır.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: [
    'Kayaaltı’nın tüf depoları: plakaya her basış bütün tahta kapıları ve kapakları birden değiştirir.',
    'Kapıya varmadan basışlarını say: iki plakadan birine bas, öbürünün üstünden atla. Kapı açılmazsa bir plakaya daha bas.',
  ],
  hintsEn: [
    'The tuff stores of Kayaaltı: every step on a plate swaps all the wooden doors and hatches at once.',
    'Count your steps before you reach a door: press one of the two plates and jump over the other. If the door stays shut, press a plate once more.',
  ],
  npcs: [{ name: 'Depo Bekçisi Edip', look: 'amca', text: 'Tüf kaya elmayı yaz kış serin tutar evladım; Niğde elması bu depolarda aylarca bekler. İlk deponun sol duvarında bir oyuk var, ağzı karanlık. Plakaya basınca elma kasaları belirir; üstlerine çık, oyukta bir göz parlar.' }],
  npcsEn: [{ name: 'Edip the Storekeeper', text: 'The tuff rock keeps apples cool in summer and winter, my child; Niğde apples wait in these stores for months. In the left wall of the first store there is a niche with a dark mouth. Press the plate and the apple crates appear; climb them and an eye glints in the niche.' }],
  chunks: [
    [
      '      ##############################################################  ',
      '      ##############################################################  ',
      '      ##############################################################  ',
      '      ##############################################################  ',
      '      ##############################################################  ',
      '      ##############################################################  ',
      '      ##############################################################  ',
      '      ##############################################################  ',
      '      ##############################################################  ',
      '      ##############################################################  ',
      '      ##############################################################  ',
      '      ##############################################################  ',
      '      ##############################################################  ',
      '      # %         ##################################################  ',
      '      #!%         ##################################################  ',
      '      ###         ##################################################  ',
      '                   [                ]                [                ',
      '          ]]       [                ]                [                ',
      '          ]]]      [                ]                [                ',
      ' ?  n     ]]] ? _  [        F _  _  ]          _  _  [                ',
      '#####################]]]]]]]##########[[[[[[[##########]]]]]]]########',
      '#####################^^^^^^^##########^^^^^^^##########^^^^^^^########',
      '######################################################################',
      '######################################################################',
    ],
  ],
}
