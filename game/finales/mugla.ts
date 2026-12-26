import type { Prelude } from './types'

/**
 * Rüzgâr yönü: rüzgâr gülü (plaka) yönü çevirir. Lodos eserken turuncu taşlar, poyraz eserken mavi taşlar durur.
 * İki rüzgâr gülü, üç sal, tek soru: hangi taş ne zaman lazım?
 *  1. Sal ile kaya oyuğuna geç, rüzgâr gülüne bas (poyraz): oyuğun önünde mavi basamaklar belirir, kayanın tepesine çık.
 *  2. Tepeden sekiye çıkan basamaklar turuncu: poyrazla gelen çıkamaz, oyuktaki rüzgâr gülü de artık aşağıda kaldı
 *     (dönersen mavi basamaklar gider). İkinci rüzgâr gülü salın öbür ucundaki tünekte: sal ile git, bas (lodos),
 *     sal ile geri dön. Dönüşte turuncu taş salın yolunu keser: üstünden atlanır (ya da üstünden sekiye çıkılır).
 *  3. Seki (bayrak, lodosla alınır): son sal, yolunda yine bir turuncu taş.
 * Kilitlenme yok: her yerden bir rüzgâr gülüne dönülür. Plakasız, yalnız birinci ya da yalnız ikinci plakayla sona
 * varılamadığı çözücüyle denendi.
 * Nazar boncuğu kaya oyuğunun dibinde, mavi kapının ardında: kapı yalnız lodosta açıktır, yani rüzgâr gülüne basmadan
 * üstünden atlayan alır (basan, bir daha basıp kapıyı açabilir).
 */
export const prelude: Prelude = {
  medal: 100,
  hints: [
    'Rüzgâr gülüne basınca yön döner: turuncu taşlar gider, mavi taşlar gelir. İlk gül karşıdaki kaya oyuğunda, sal yanaşınca bin.',
    'Sekiye çıkan basamaklar turuncu, oyuktaki güle dönersen mavi basamaklar gider. Denize bak: salın öbür ucunda bir gül daha var.',
    'Sal yanaşınca bin, yolundaki turuncu taşın üstünden atla. Karşı sekiye varınca in.',
  ],
  hintsEn: [
    'Step on a wind rose and the wind turns: orange stones go and blue ones come. Board the raft; the first is in the rock hollow across the water.',
    'The steps to the ledge are orange, and going back to the hollow’s wind rose removes the blue ones. Look out to sea: another waits at the raft’s far end.',
    'Board the raft when it comes in and jump over the orange stone in its way. Step off at the far ledge.',
  ],
  npcs: [{ name: 'Paraşüt Pilotu Alper', look: 'eo3fcQ', text: 'Babadağ’dan atlayan önce rüzgâra bakar: lodos mu, poyraz mı? Burada yönü sen çevirirsin; ama her çevirişte bir yol açılır, bir yol kapanır. Kaya oyuğuna girince rüzgâr gülüne hemen basma: oyuğun dibinde bir şey parlıyor, poyraz eserse kapısı kapanır.' }],
  npcsEn: [{ name: 'Alper the Paragliding Pilot', text: 'Whoever jumps from Babadağ reads the wind first: lodos or poyraz? Here you turn it yourself, but every turn opens one way and closes another. When you enter the rock hollow, do not step on the wind rose at once: something shines at the back, and its door shuts when the poyraz blows.' }],
  chunks: [
    [
      '                                              [                 ',
      '                                     F ?      [                 ',
      '                                [[ #####|MMMM     | ####        ',
      '                                                                ',
      '                             [[                                 ',
      '                                                                ',
      '                          [[                                    ',
      '                        ? [[      [                             ',
      '                    ###########   [      _                      ',
      '                       ########MMMM     ###                     ',
      '                   ]   ########                                 ',
      '                       ########                                 ',
      '               ]]      ########                                 ',
      '                           ]  #                                 ',
      '                  ]]       ]  #                                 ',
      ' ?  n    |MMM     |     _F ] !#                              l  ',
      '########~~~~~~~~~~~~###########~~~~~~~~~~~~~~~~~~~~~~~~~~#######',
      '########~~~~~~~~~~~~###########~~~~~~~~~~~~~~~~~~~~~~~~~~#######',
      '########~~~~~~~~~~~~###########~~~~~~~~~~~~~~~~~~~~~~~~~~#######',
      '########~~~~~~~~~~~~###########~~~~~~~~~~~~~~~~~~~~~~~~~~#######',
    ],
  ],
}
