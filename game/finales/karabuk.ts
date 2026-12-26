import type { Prelude } from './types'

/**
 * Cinci Han'ın Kapıları: avlunun dört kapısı. Tavana kadar uzanan kapılar plakayla çevrilir (turuncu [ kapalıyken katı,
 * mavi ] açıkken katı; her plaka bütün kapıları birden çevirir ve bir daha basınca geri döner). Han bir hava kilidi
 * gibi çalışır: bir kapıdan geçince arkandan kapanır, sonraki plaka bir sonrakini açar. Sıra: turuncu (açık durum),
 * mavi (kapalı durum), turuncu, mavi.
 *  1. Başlangıçta basılmamış durum: turuncu kapı kapalı. İlk plakaya bas, geç. İkinci plaka (bayraktan sonra) mavi kapıyı açar.
 *  2. Mavi kapıdan sonra iki plaka art arda: ikisine de basarsan durum değişmez. Birine bas, ötekinin üstünden atla
 *     (yanlış bastıysan geri dönüp bir daha bas: kilitlenme yok, plaka istendiği kadar basılır).
 *  3. Turuncu kapıdan sonra son plaka maviyi açar. Nazar boncuğu han avlusunun üst sedirlerinde, son kapının önünde:
 *     sedirlerden sedire zıpla.
 * Düğme bayrakla saklanır (F ikinci odada): ölünce o durumda doğarsın; tavana kadar kapılar kaçak bırakmaz.
 */
export const prelude: Prelude = {
  medal: 55,
  hints: [
    'Cinci Han’da plakaya bas: turuncu kapılar açılır, mavi kapılar kapanır, bir daha basarsan geri döner. Geçtiğin kapı arkandan kapanır.',
    'Her kapı kendi renginde açılır: önündeki maviyse plaka onu açmalı. İki plaka art ardaysa birine bas, ötekinin üstünden atla.',
    'Son kapı mavi: son plakaya bas, turuncular kapanır, maviler açılır. Kapıdan önce başını kaldır: avlunun üst sedirleri görünür.',
  ],
  hintsEn: [
    'At Cinci Han, step on a plate: orange gates open and blue gates close, and another step swaps them back. Once you pass a gate it closes behind you.',
    'Each gate opens in its own colour: if the next is blue, the plate must open it. With two plates in a row, press one and hop over the other.',
    'The last gate is blue: press the last plate, the orange ones close and the blue ones open. Before the gate, look up: the upper benches of the courtyard come into view.',
  ],
  npcs: [{ name: 'Hancı Tahsin Efendi', look: 'ey3tgBw', text: 'Cinci Han’ın kapıları dört yüz yıla yakındır arkandan kapanır evlat; biri açılırsa öbürü kapanır, han böyle çalışır. İki plaka yan yanaysa ikisine basmak boşunadır. Son kapıya varınca yukarı bak: avlunun sedirlerinde bir göz parlar.' }],
  npcsEn: [{ name: 'Tahsin the Innkeeper', text: 'The gates of Cinci Han have closed behind travellers for nearly four hundred years, my child; when one opens the other closes, that is how the inn works. If two plates sit side by side, pressing both is wasted effort. When you reach the last gate, look up: an eye glints on the benches of the courtyard.' }],
  chunks: [
    [
      '################################################################',
      '################################################################',
      '################################################################',
      '################################################################',
      '################################################################',
      '################################################################',
      '################################################################',
      '################################################################',
      '################################################################',
      '################################################################',
      '################################################################',
      '################################################################',
      '            [[          ]]             [[               ]]      ',
      '            [[          ]]             [[               ]]      ',
      '            [[          ]]             [[       !       ]]      ',
      '            [[          ]]             [[      ===      ]]      ',
      '            [[          ]]             [[               ]]      ',
      '            [[          ]]             [[  ===          ]]      ',
      '            [[          ]]             [[               ]]      ',
      '  n ?  _    [[  ?  F _  ]]  ?  _  _    [[           _   ]]      ',
      '################################################################',
      '################################################################',
      '################################################################',
      '################################################################',
    ],
  ],
}
