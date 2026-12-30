import type { Prelude } from './types'

/**
 * Nara meydan yolu: Nara Parkı. Çimendeki taşlar her zıplayışta yer değiştirir (nöbet taşı), hamurdan sıçrayış ise sayılmaz.
 * Hamurun ucunda iki taş görünür: "iki kez zıpladım" diyen yakındakini seçer ve düşer; doğrusu uzaktakidir. Nazar boncuğu hamurun ters (sol) ucunda.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Nara Parkı: Her zıplayışta taşlar yer değiştirir, hamurdan sıçrayış sayılmaz. İneceğin taşı seçmeden önce zıplayışlarını say.'],
  hintsEn: ['Nara Park: The stones swap places with every jump, but a leap from the dough does not count. Count your jumps before you pick a stone.'],
  npcs: [{ name: 'Geyik Bakıcısı Tetsuya', look: 'eo2wgAm', text: 'Geyik krakerine şeker koymayız. Bitince ellerini aç, boş olduğunu göster; başlarını eğip giderler. Çimenin taşları da selama karşılık verir. Herkes hamurun altında sağa koşar; sol ucuna uzanan bir çift göz görür, mavi mavi bakar.' }],
  npcsEn: [{ name: 'Tetsuya the Deer Keeper', text: 'We put no sugar in the deer crackers. When you run out, open your hands and show them empty; the deer will nod and wander off. The stones in the grass answer a bow too. Everyone under the dough hurries right. Reach for its left end and something blue looks back at you.' }],
  chunks: [
    [
      '             ############                   ',
      '             ############                   ',
      '             ############                   ',
      '             ############                   ',
      '             ############                   ',
      '             ############                   ',
      '             ############                   ',
      '             ############                   ',
      '             ############                   ',
      '             ############                   ',
      '             ############                   ',
      '             ############                   ',
      '             ############                   ',
      '             ############                   ',
      '              ńńńńńńńńńńń                   ',
      '             !                              ',
      '                                            ',
      '                           éé               ',
      '                éé                éé        ',
      ' ?  n      ÉÉ                ÉÉ             ',
      '#########                              #####',
      '#########                              #####',
      '#########^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#####',
      '############################################',
    ],
  ],
}
