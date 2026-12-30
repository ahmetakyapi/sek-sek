import type { Prelude } from './types'

/**
 * Paro meydan yolu: okçuluk karşılaşması. Dört yay soldan sağa 0,9 sn arayla atar ve uçuşları eşittir: en alttaki oka binen, her basamağa bir sonraki
 * ok saplanırken çıkar. Tepede son ok düşman tuzağının altından kuleye uçar; nazar boncuğu kulenin sağ duvarındaki oyuktadır.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Okçuluk Karşılaşması: Yaylar soldan sağa sırayla atar. En alttaki oka bin; o saplanınca sıradaki basamak gelir.'],
  hintsEn: ['The Archery Match: The bows fire in turn, left to right. Ride the lowest arrow; as it sticks, the next step arrives.'],
  npcs: [{ name: 'Hakem Tshering', look: 'ey4kgAm', text: 'Bugün dört okçu var ve hiçbiri sırasını şaşırmaz; şaşıran, çayları ısmarlar. Tepedeki kuleye varan herkes ayağının altındaki çatlak döşemeye bakar. Ben sağ duvara bakarım: biraz yukarıda, karanlıkta mavi bir göz bize bakıyor.' }],
  npcsEn: [{ name: 'Tshering the Scorekeeper', text: 'There are four archers today and none of them ever misses a turn; whoever does buys the tea. Everyone who reaches the tower up there looks at the cracked floor under their feet. I look at the wall on the right: a little higher up, in the dark, a blue eye is looking back at us.' }],
  chunks: [
    [
      '###############                                     ###########',
      '###############                                     ###########',
      '###############                                     ###########',
      '###############                                     ##   ######',
      '###############                                     ##   ######',
      '###############                                     ##   ######',
      '###############                                     ##   ######',
      '###############                                     ##   ######',
      '###############                                     ##   %  ###',
      '###############                                     ##   % !###',
      '###############                                     <#   ######',
      '###############                                          ######',
      '###############                 F                        ######',
      '##############ĵ               ######ĵ               ##XXX######',
      '############               ^  #######               ##   ######',
      '###########ĵ               #                        ##   ######',
      '#########               ^                           ##   ######',
      '########ĵ               #                           ##         ',
      '                     ^                              ##         ',
      ' ? n ĵ               #                              ##         ',
      '##########                                          ###########',
      '##########                                          ###########',
      '##########^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^###########',
      '###############################################################',
    ],
  ],
}
